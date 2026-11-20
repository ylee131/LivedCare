# CareBridge

**Make your care plan fit your life.**

CareBridge is a patient-facing, AI-assisted prototype. It helps people see where a care plan may clash with their real life, and helps them bring those barriers to the right person before the barriers lead them to delay, give up on, or quietly change their care.

> A medically appropriate care plan is not necessarily a feasible care plan.

## Problem

Care plans are written for an idealized patient. Real patients have hourly jobs, no car, children to pick up, tight budgets, and instructions in a language that may not be their first. When a plan doesn't fit, patients often don't say so. They delay, skip, or adjust care on their own, and the care team never learns why.

## Objective

Help patients answer four questions:

1. What is my care plan asking me to do?
2. What might make those steps difficult in my actual life?
3. Who should I talk to about those difficulties, and what should I ask?
4. Are there verified local resources that may be able to help?

## Target audience

Adults managing outpatient care who may face cost, insurance, transportation, scheduling, caregiving, food, pharmacy, language, technology, housing, or accessibility barriers, or who are unfamiliar with the healthcare system. CareBridge never assumes a barrier from who someone is.

## Behavioral goal

The goal is **not** compliance. It is a patient who arrives at their next visit **prepared to participate in care planning**, with a short list of specific, respectful questions and an idea of who can help. Barriers surface early, while the care team can still plan around them.

## What it does

A calm, mobile-first, three-step guided flow (not a chatbot):

1. **Your care plan.** Paste instructions or describe them in plain words.
2. **Your life.** Free text, optional "I want to think about this" topics, and a confidence check.
3. **Your Care Plan Check:**
   - **Plan at a glance:** discrete steps, with unclear ones labeled "worth clarifying".
   - **Feasibility map:** each step marked *Looks workable* / *Worth discussing* / *Need more information*, with the patient's own words as evidence.
   - **When things add up:** compounding barriers, e.g. no car + no weekday time off → the two-week follow-up.
   - **What would make this workable?** Pick logistical options (evening visit, video visit, ride help…) and they become questions.
   - **What should I ask?** 3–6 grounded questions.
   - **People who may be able to help:** roles, not specific people.
   - **Resources:** optional ZIP code, then listings from the resource service, plus 211.
   - **My Care Plan Questions:** a print-friendly summary with Print, Save as PDF, Copy questions, and Start over.

Also included: `/evaluation` (testing dashboard) and `/privacy`.

## Architecture

```
Browser (state in memory only)
  │  POST /api/analyze  {carePlan, lifeContext, selectedTopics, confidence}
  ▼
Route handler ── Zod request validation ── rate limit
  ▼
analyze.ts (server-only)
  1. redact identifying info (phones, emails, dates, IDs, addresses, names)
  2. Claude via official SDK — structured output validated by a Zod schema
     (no key? → only the 3 demo cases work, clearly labeled "Sample result")
  3. guardrails.ts — deterministic enforcement (see below)
  4. step status, roles, and resource categories computed in code
  ▼
Browser renders the Care Plan Check
  │  POST /api/resources {zip, categories}   ← only after barriers are shown
  ▼
resources/service.ts → providers (NYC Open Data* · NYC Benefits Platform (planned) · curated listings) → 211 fallback
```

**The AI decides reasoning, never resource facts.** Claude can say "this patient may want transportation help". Only the resource service can say which program, link, or description to show.

| Layer | Tech |
| --- | --- |
| App | Next.js 16 (App Router), TypeScript, Tailwind CSS v4 |
| AI | Anthropic official SDK, `claude-opus-5-5`, structured outputs via Zod, server-side refusal fallback |
| Validation | Zod (requests, model output, external data) |
| Tests | Vitest (unit + guardrail suite), live eval script |
| Hosting | Vercel-compatible; no database, no auth |

Key files: `src/lib/schema.ts`, `prompt.ts`, `analyze.ts`, `guardrails.ts`, `privacy.ts`, `resources/`, `eval/`.

## Responsible-AI principles

- **Ask, don't assume.** Every concern is labeled `PATIENT_STATED`, `POSSIBLE`, or `NEEDS_CLARIFICATION`. The guardrails *enforce* this:
  - `PATIENT_STATED` must quote the patient verbatim, or it is downgraded.
  - Concerns with no basis are removed.
  - A preference such as "I prefer Spanish" or an insurance type is never treated as a barrier.
  - A selected topic can't create a "you told us" concern or a compounding barrier.
- **No medical decisions.** Text suggesting skipping, splitting, spacing out, or stopping medication, or that diagnoses, is replaced with a question for the care team. Restated steps can't introduce new doses or frequencies. Steps not in the care plan are removed.
- **No fabricated resources.** Model-written URLs, phone numbers, emails, and named organizations are stripped. Resources come only from the resource service.
- **Roles, not people.** "People who may be able to help" comes from a fixed table, phrased as roles that a clinic may or may not have.
- **No risk scores.** Only three plain-language states.
- **Transparency.** Each result has a "How we checked this" panel listing every guardrail intervention.
- **Evaluated, not just built.** `/evaluation` shows two kinds of tests:
  - deterministic guardrail tests (adversarial bad outputs);
  - live model tests, graded "model alone" vs "with guardrails". These cover unsupported inference, counterfactual pairs (language / insurance / race), the no-barrier case, medication-cost safety, resource hallucination, plan fidelity, and compounding barriers.

## Privacy

There are no accounts, no database, and no stored submissions. Patient text is never logged; only error codes are. There are no analytics. Identifying details are redacted before the model call. ZIP code is optional and never stored, and street addresses are never requested. API keys live only in server environment variables. **This prototype is not intended for protected health information.**

## Limitations

- **Resource data is sample data in this build.** The curated NYC listings point to official program websites but have not been re-verified by a person. The build environment had no internet access. They are labeled "Sample listing" in the UI. The NYC Open Data provider is implemented but **disabled by default** until its dataset id and field names are confirmed against data.cityofnewyork.us.
- Resource listings are NYC-only. Everywhere else, users get the 211 fallback.
- The guardrails are rule-based. They catch clear failures, not every subtle one, and are tuned for English.
- Evaluation cases are synthetic and few. Live results vary run to run and should be tracked over time.
- The rate limiter is in-memory (per server instance).
- Not clinically validated. Needs review by clinicians, patients, and community health workers before any real use.

## Setup

Requires Node.js 20+.

```bash
npm install
```

```bash
cp .env.example .env.local
```

Edit `.env.local` and set `ANTHROPIC_API_KEY` (from https://console.anthropic.com/). Without a key, the app still runs and the three built-in examples show labeled sample results.

```bash
npm run dev
```

Open http://localhost:3000.

### Tests

```bash
npm run check
```

Runs typecheck, lint, and unit tests, including the guardrail evaluation suite.

```bash
npm run eval:live
```

Runs the live model evaluation (~12 model calls). It needs a key, and it records results that `/evaluation` displays.

## Deployment (Vercel)

1. Push this repository to GitHub and import it at https://vercel.com/new. The framework is detected automatically.
2. In **Project → Settings → Environment Variables**, add `ANTHROPIC_API_KEY`. Optionally add `ENABLE_LIVE_EVALUATION=true` to allow the live-test button on `/evaluation` (each click costs ~12 model calls).
3. Deploy. The analysis route runs as a serverless function (`maxDuration` 120s; the live evaluation route uses 300s and may need a paid plan).

Never commit `.env.local`.

## Screenshots

| Landing | Feasibility map | Ask, don't assume |
| --- | --- | --- |
| ![Landing](docs/screenshots/landing.png) | ![Feasibility map](docs/screenshots/feasibility-map.png) | ![Ask, don't assume](docs/screenshots/ask-dont-assume.png) |

| What would make this workable? | Printable summary | Evaluation dashboard |
| --- | --- | --- |
| ![Workable](docs/screenshots/workable.png) | ![Summary](docs/screenshots/summary-print.png) | ![Evaluation](docs/screenshots/evaluation.png) |
