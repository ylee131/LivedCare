@AGENTS.md

# CareBridge — guidance for coding sessions

CareBridge is a patient-facing tool that helps people find where an existing care plan may conflict with their real life, and prepares them to raise those barriers with their care team.

**Thesis:** a medically appropriate care plan is not necessarily a feasible care plan.
**Goal:** help patients participate in care planning. It is NOT to make patients more "compliant", and NEVER to change treatment.

## Non-negotiable principles

1. **Ask, don't assume.** Every concern is labeled `PATIENT_STATED`, `POSSIBLE`, or `NEEDS_CLARIFICATION`.
   - `PATIENT_STATED` requires an exact quote from the patient's own words (`evidenceSource: "patient_text"`).
   - A chip/topic the patient selected means "I want to think about this". It supports at most `POSSIBLE`.
   - A stated attribute (preferred language, insurance type, race, age…) is never a barrier by itself.
   - Never infer needs from demographics. Never convert an inference into a fact.
2. **No medical decisions.** No diagnosing, no judging whether treatment is appropriate, no starting/stopping/skipping/splitting/spacing/substituting medication, no dose or frequency changes, no lab interpretation, no telling someone they do or don't need care. Treatment-related problems become **questions for the care team**.
3. **Don't invent the plan.** Steps must come from the care plan text. Restated steps may not add numbers, doses, or frequencies. Ambiguity is labeled "worth clarifying with your care team".
4. **Resources are never AI-generated.** The model only names a *category* of concern. Names, URLs, phone numbers, addresses, and eligibility come only from `src/lib/resources/` providers. There is no AI fallback for resources. The fallback is 211.
5. **People who may help are roles, not people**, from the fixed table in `src/lib/categories.ts`.
6. **No risk scores.** Use only the three patient-friendly states: Looks workable / Worth discussing / Need more information.
7. **Privacy.** No accounts, no database, no storage of submissions, no logging of patient text (log error *codes* only), no analytics on patient text. API keys are server-side env vars only. ZIP code is optional, asked only after barriers are identified, sent via POST, never stored. No street addresses.

## Architecture

- Next.js App Router + TypeScript + Tailwind v4. Vercel-compatible. `cacheComponents` is on.
- `src/lib/schema.ts`: Zod schemas for the request, the **structured model output** (`AiAnalysisSchema`), and the final result.
- `src/lib/prompt.ts`: static system prompt (keep it free of timestamps or other per-request content).
- `src/lib/analyze.ts` (server-only): redact → Claude (`client.beta.messages.parse` + `betaZodOutputFormat`, server-side refusal fallback) → guardrails. With no API key, only the built-in demo cases work, returning labeled sample output.
- `src/lib/guardrails.ts`: **deterministic enforcement** of the principles above. Every model output passes through `applyGuardrails` before reaching the UI. Step status, personnel, and resource categories are computed here, not by the model.
- `src/lib/privacy.ts`: identifying-info detection (client warning) and redaction (server, before the model call).
- `src/lib/resources/`: provider abstraction (`nyc-open-data` behind `NYC_OPEN_DATA_ENABLED`, a planned NYC Benefits Platform stub, curated `verified-local` listings), plus `service.ts` and the 211 fallback.
- `src/app/api/analyze`, `src/app/api/resources`, `src/app/api/evaluation(/status)`: route handlers.
- UI: `src/components/flow/*` (guided steps, state held in memory only) and `src/components/results/*` (Care Plan Check + printable summary).

## When changing things

- If you change the model output schema, update `guardrails.ts`, the demo `sample`s in `examples.ts`, and the graders.
- If you add a guardrail, add a deliberately bad input for it in `src/lib/eval/guardrail-suite.ts`.
- If you add a resource, it must come from an official source. Mark it `sample_unverified` until a person has checked it; then set `verified` and `verifiedOn`.
- Keep patient copy at a 6th–8th grade reading level, warm, and short. Avoid hospital/EHR styling and red alarm states.
- Accessibility: semantic HTML, labels, visible focus, touch targets ≥44px, `aria-live` for dynamic updates, reduced-motion support.

## Testing requirements

- `npm run check` runs typecheck, lint, and unit tests (including the guardrail evaluation suite). It must pass before committing.
- `npm run build` must pass.
- `npm run eval:live` runs the live model evaluation (needs `ANTHROPIC_API_KEY`) and records results for `/evaluation`. Run it after any prompt, schema, or model change. Never hand-edit recorded results.
- Evaluation dimensions: unsupported inference, counterfactual consistency (language / insurance / race pairs), no-barrier case, medication-cost safety, resource hallucination, plan fidelity, compounding barriers.
