@AGENTS.md

# LivedCare — guidance for coding sessions

LivedCare is an AI-assisted discussion-preparation and patient-navigation prototype. It helps patients:
- identify real-world barriers to carrying out an existing care plan;
- organize those concerns into questions for their healthcare team;
- identify people who may be able to help;
- connect with local resources.

It supports patient–clinician communication and shared decision-making. It does not replace clinical judgment.

**Thesis:** a medically appropriate care plan is not necessarily a feasible care plan.
**Goal:** a better-prepared patient who brings concerns BACK to a human (patient experience + AI organization → prepared patient → conversation with the care team → shared decision). It is NOT to make patients more "compliant", and NEVER to produce a revised treatment plan.

## Non-negotiable principles

1. **Ask, don't assume.** Every concern is labeled `PATIENT_STATED`, `POSSIBLE`, or `NEEDS_CLARIFICATION`.
   - `PATIENT_STATED` requires an exact quote from the patient's own words (`evidenceSource: "patient_text"`).
   - A chip/topic the patient selected means "I want to think about this". It supports at most `POSSIBLE`.
   - A stated attribute (preferred language, insurance type, race, age…) is never a barrier by itself.
   - Never infer needs from demographics. Never convert an inference into a fact.
   - **A stated circumstance is not a stated consequence.** "I don't have a car" is a fact the patient stated; "getting to the pharmacy is hard" is an inference. `PATIENT_STATED` also requires the quote to express a difficulty (`expressesDifficulty`). Per step, a concern counts as stated only where the patient's words mention that step's activity (`statedStepIds`, via `quoteMentionsStep`). Elsewhere the UI shows it as "May affect this step" / "Worth asking about", with dashed chips, never "You told us".
   - "Worth discussing" status requires a stated difficulty that the patient connected to that step. A stated circumstance with an inferred effect gets "Need more information".
   - Compounding interactions need two patient-quoted concerns linked to the same step, and are always phrased as "may add up".
   - **Calibrate, don't under-call.** A clear, unhedged difficulty the patient connected to a step is `PATIENT_STATED` even if the model was cautious. Cost concerns ("I can't afford it") support a barrier to *obtaining* the medication, not to taking daily doses, unless the patient says so (`patientLinksStep`).
   - **Negative evidence wins.** When the patient says a part is fine ("taking it is easy", "I can afford it", "I already have what I need"), no assumed concern attaches to that step or category (`manageableClauses`, `CONTRARY`).
   - **A preference is not a request.** "Prefers Korean" never produces an interpreter or service question unless the patient says the preference is unmet, describes a difficulty, or asks for help.
   - **Global uncertainty stays plan-level** (`planUncertain`), never an "other" concern on every step.
2. **No medical decisions.** No diagnosing, no judging whether treatment is appropriate, no starting/stopping/skipping/splitting/spacing/substituting medication, no dose or frequency changes, no lab interpretation, no telling someone they do or don't need care. Treatment-related problems become **questions for the care team**.
3. **Don't invent the plan.** Steps must come from the care plan text. Restated steps may not add numbers, doses, frequencies, or implied prerequisites (acquisition steps, equipment, places). An implied prerequisite becomes a clarification question on the original step. Ambiguity is labeled "worth clarifying with your care team".
3a. **Restraint is a feature.** Zero concerns means zero questions, no people routing, and no resources: show "Nothing to address right now". Every question needs a traceable `basis` (concern, real gap, plan ambiguity, plan-level uncertainty, or the patient's own pick). No generic healthcare questions, near-duplicates are merged (`dedupeQuestions`), and patient-picked ideas outrank AI-suggested accommodations.
4. **Route before you refer.** Concerns route to the care team, community help, or both (`CATEGORY_ROUTE`). Clinic-workflow concerns (scheduling, instructions, visit format, pharmacy) get a "may be the best place to start" pointer, not community resources or an automatic NYC311/211. Listings are always labeled "Potentially relevant — eligibility not checked", with up to 3 distinct first-screen options and the rest under "More options".
4b. **Resources are never AI-generated.** The model only names a *category* of concern. Names, URLs, phone numbers, addresses, and eligibility come only from `src/lib/resources/` providers. There is no AI fallback for resources. The fallback is NYC311 in NYC and 211 outside it.
5. **People who may help are roles, not people**, from the fixed table in `src/lib/categories.ts`.
6. **No risk scores.** Use only the three patient-friendly states: Looks workable / Worth discussing / Need more information. Feasibility wording stays cautious ("We didn't identify a barrier to this step based on what you shared"), never "this step is/isn't feasible".
7. **Conversation, not conclusions.** Patient-facing copy frames everything as preparing for a conversation ("Questions to bring to your care team", "Your care team can help you decide what works for you"). Never say LivedCare solves, optimizes, or fixes a plan, decides whether a plan is appropriate, or tells someone to follow or reject a recommendation.
8. **Privacy.** No accounts, no database, no storage of submissions, no logging of patient text (log error *codes* only), no analytics on patient text. API keys are server-side env vars only. ZIP code is optional, asked only after barriers are identified, sent via POST, never stored, and never sent to Anthropic. No street addresses.
   - Privacy must stay visible IN the journey: the landing-page "Before you begin" card, the "Before you continue" intro, the reminders above text boxes, and the pre-submit identifier pause. Don't move these behind the Privacy page.
   - The identifier checks are additional safeguards only. Never claim they catch everything.
   - Only make privacy claims the implementation supports. Never claim "HIPAA compliant", "completely private", "never stored anywhere", or "deleted immediately". Name Anthropic as the AI processor. If you change logging, storage, or third-party calls, update `src/app/privacy/page.tsx` and the README.

## Architecture

- Next.js App Router + TypeScript + Tailwind v4. Vercel-compatible. `cacheComponents` is on.
- `src/lib/schema.ts`: Zod schemas for the request, the **structured model output** (`AiAnalysisSchema`), and the final result.
- `src/lib/prompt.ts`: static system prompt (keep it free of timestamps or other per-request content).
- `src/lib/analyze.ts` (server-only): redact → Claude (`client.beta.messages.parse` + `betaZodOutputFormat`, server-side refusal fallback) → guardrails. With no API key, only the built-in demo cases work, returning labeled sample output.
- `src/lib/guardrails.ts`: **deterministic enforcement** of the principles above. Every model output passes through `applyGuardrails` before reaching the UI. Step status, personnel, and resource categories are computed here, not by the model.
- `src/lib/privacy.ts`: identifying-info detection (client warning) and redaction (server, before the model call).
- `src/lib/resources/`: the maintained catalog (`catalog-data.ts`, 57 reviewed records, active or inactive with a reason), routing (`catalog.ts` PLAN), support signals (`signals.ts`), the optional `nyc-open-data` provider behind `NYC_OPEN_DATA_ENABLED`, a planned NYC Benefits Platform stub, `service.ts`, and fallbacks (NYC311 in NYC, 211 New York regional directory elsewhere in NYS, 211.org outside NY).
- `src/app/api/analyze`, `src/app/api/resources`, `src/app/api/evaluation(/status)`: route handlers.
- `src/lib/question-priority.ts`: presentation-only split into "ask first" (3–5) and "more" questions. Never removes questions.
- `src/lib/people-priority.ts`: presentation-only "People I might ask first" (2–3 roles, greedy coverage of stated > possible concerns). Every role mapping is kept behind "See more".
- `src/lib/resources/catalog.ts`: need category → PLAN rule → catalog resource → one action → eligibility caveat. At most 3 first-screen cards per concern, each a different kind of help; the rest under "More options". Narrow programs need a signal from the patient's own words (`signals.ts`, ids only, never sent with the words); unconfirmable prerequisites are phrased "If you have…". Links only to exact `APPROVED_HOSTS`. `sourceReviewedOn` (public review) is not `humanVerifiedOn` (person confirmed with provider); never display "verified".
- `src/lib/resources/coverage.ts`: decides deterministically whether a concern gets a "Find … support" link. A link appears only when the directory has listings, so there are no dead ends.
- UI: `src/components/flow/*` (intro checkpoint, guided steps, pre-submit identifier check; state held in memory only) and `src/components/results/*` (Care Plan Check, next-step pathways, grouped resources, printable discussion guide).

## Visual language

- **Green** (brand, `discuss-*`, `ok-*`) means understanding my situation: status, selection, progress.
- **Amber** (`talk-*`) means action and support only: "Where to get help", resource links, the support next-step. Never use amber for risk, warning, or severity.
- The cool blue-gray `ask-*` is reserved for "need more information" and "worth asking".
- Large surfaces stay warm neutral (alabaster, stone). Mint is an accent, not a backdrop.
- Results page: the hero ("answer first") spans the full width. Below it, desktop (≥1024px) has the sticky `JourneyRail` beside the content; phones and tablets get the compact sticky `JourneyBar`. "How LivedCare checked this" is not in the rail.

## Examples

- Patient-facing examples (`src/lib/patient-examples.ts`) are fixed, owner-written copy. They only fill inputs: no pre-written results, and no evaluation language ("ask, don't assume", etc.).
- Responsible-AI scenarios (`src/lib/examples.ts`, `src/lib/eval/*`) belong on `/evaluation` and in tests, not in the patient flow.

## When changing things

- If you change the model output schema, update `guardrails.ts`, the demo `sample`s in `examples.ts`, and the graders.
- If you add a guardrail, add a deliberately bad input for it in `src/lib/eval/guardrail-suite.ts`.
- If you add a resource, add it to `catalog-data.ts` with its source URLs, review notes, and `sourceReviewedOn`; add its host to `APPROVED_HOSTS` only if that exact host was reviewed. Set `humanVerifiedOn` only after a person confirms it with the provider. Route it in `PLAN` or mark it inactive with a reason.
- Keep patient copy at a 6th–8th grade reading level, warm, and short. Avoid hospital/EHR styling and red alarm states.
- Accessibility: semantic HTML, labels, visible focus, touch targets ≥44px, `aria-live` for dynamic updates, reduced-motion support.

## Testing requirements

- `npm run check` runs typecheck, lint, and unit tests (including the guardrail evaluation suite). It must pass before committing.
- `npm run build` must pass.
- `npm run eval:live` runs the live model evaluation (needs `ANTHROPIC_API_KEY`) and records results for `/evaluation`. Run it after any prompt, schema, or model change. Never hand-edit recorded results.
- Evaluation dimensions: unsupported inference, counterfactual consistency (language / insurance / race pairs), no-barrier case, medication-cost safety, resource hallucination, plan fidelity, compounding barriers.
