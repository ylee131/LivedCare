# LivedCare

**Make your care plan fit your life.**

LivedCare is an AI-assisted discussion-preparation and patient-navigation prototype. It helps patients:
- identify real-world barriers to carrying out an existing care plan;
- organize those concerns into questions for their healthcare team;
- identify people who may be able to help;
- connect with local resources.

It is designed to support patient–clinician communication and shared decision-making, not to replace clinical judgment.

> A medically appropriate care plan is not necessarily a feasible care plan.

```
Patient experience + AI organization → better-prepared patient → conversation with the care team → shared decision
```
not
```
Patient experience + AI → revised treatment plan
```

## Current prototype scope

- **Data:** synthetic or de-identified information only. Not intended for protected health information (PHI), and not evaluated for HIPAA compliance.
- **Clinical status:** not clinically validated. Not medical advice, and not a substitute for a healthcare professional.
- **AI processing:** uses the Anthropic API (Claude).
- **Storage:** no patient accounts, and no LivedCare database storing submissions.
- **Safety:** deterministic guardrails check every model output after the model runs.
- **Resources:** listings come from a separate, deterministic resource layer. The AI never generates them.

## Problem

Care plans are written for an idealized patient. Real patients have hourly jobs, no car, children to pick up, tight budgets, and instructions in a language that may not be their first. When a plan doesn't fit, patients often don't say so. They delay, skip, or adjust care on their own, and the care team never learns why.

## Objective

Help patients answer four questions:

1. What is my care plan asking me to do?
2. What might make those steps difficult in my actual life?
3. Who should I talk to about those difficulties, and what should I ask?
4. Are there verified local resources that may be able to help?

## Target audience

Adults managing outpatient care who may face cost, insurance, transportation, scheduling, caregiving, food, pharmacy, language, technology, housing, or accessibility barriers, or who are unfamiliar with the healthcare system. LivedCare never assumes a barrier from who someone is.

## Behavioral goal

The goal is **not** compliance. It is a patient who arrives at their next visit **prepared to participate in care planning**, with a short list of specific, respectful questions and an idea of who can help. Barriers surface early, while the care team can still plan around them.

## What it does

A calm, mobile-first guided flow (not a chatbot):

0. **Before you continue.** A short orientation, shown once per browser tab, covering three things: keep it de-identified, use it to prepare rather than replace care, and your text is processed by Anthropic's API. It is not legal or HIPAA consent.
1. **Your care plan.** Paste instructions or describe them in plain words. A privacy reminder sits right above the text box. "Not sure what to enter?" offers three made-up examples (high blood pressure, physical therapy, type 2 diabetes) that only fill in the boxes and are clearly labeled as examples.
2. **Your life.** Free text, optional "I want to think about this" topics, and a confidence check. If the text looks like it contains an email, phone number, ID number, address and so on, submission **pauses** so the patient can edit. Nothing is sent automatically.
3. **Your Care Plan Check**, presented as *a conversation guide, not a new care plan*:
   - **Plan at a glance** plus the reminder "This is a conversation guide, not a new care plan."
   - **Feasibility map:** each step marked *Looks workable* / *Worth discussing* / *Need more information*. It separates what the patient said from what LivedCare inferred:
     - a chip is solid "You told us" only where the patient described a difficulty and connected it to that step;
     - stated circumstances ("You mentioned: 'I don't have a car'") and inferred effects ("May affect this step") are dashed and labeled as worth asking about.

     Details sit behind a "Why?" toggle, and combined barriers ("may add up") are shown inline. A step gets a "Find … support" link only where the resource catalog has options for that concern and what the patient said.
   - **Journey navigation:** a slim sticky rail on desktop (How my plan fits → What could help → What to ask → Where to get help → My summary) and a compact sticky section bar on phones and tablets. It starts below the top-level summary.
   - **Your next steps:** three equal pathways. *Ask my care team*, *Find the right person*, *Find support*.
   - **What would make this workable?** An interactive, one-concern-at-a-time explorer. The options picked become questions.
   - **Questions to bring to your care team:** 3–5 under "Questions I may want to ask first". The rest are under a collapsed "More questions I could ask". Every question can be included in or left out of the summary.
   - **People who may be able to help:** 2–3 "People I might ask first", with every other relevant role behind "See more". Descriptions are role-specific and cautious ("may help…").
   - **Find support:** optional ZIP code. Options are grouped by the patient's own concerns (e.g. "Help getting to appointments"): up to three different kinds of help first, the rest under "More options". Each card shows its source and an eligibility caveat. A "Not sure where to start?" card points to NYC311 in New York City and to 211 elsewhere.
   - **Bring this to your next conversation:** a printable summary labeled *Discussion guide — not medical advice*, ending with "Do not change your treatment based on this summary."
   - **How LivedCare checked this:** what the safety layer did, and its limits.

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
  │  POST /api/resources {zip, categories, topic ids}   ← only after barriers are shown; never the patient's text
  ▼
resources/service.ts → catalog pathways (57 reviewed records; routing in catalog.ts)
                     → providers (NYC Open Data* · NYC Benefits Platform (planned)) → NYC311 / 211 fallback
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
  - a stated circumstance ("I don't have a car") is not a stated difficulty, and a difficulty counts as stated for a step only where the patient's words mention that step's activity;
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

Privacy is surfaced in five places in the journey:
1. The "Before you begin" card next to the landing-page button.
2. The "Before you continue" screen.
3. A reminder above each text box.
4. A pause before anything is sent.
5. `/privacy`.

What happens to patient text:

| Where | What happens |
| --- | --- |
| Browser | Held in the tab's memory (React state). A pattern check pauses submission if something looks identifying. The only browser storage is a sessionStorage flag noting that the intro was seen. |
| LivedCare server | Received over HTTPS. Pattern-based redaction replaces matches with `[removed]`. Text is not written to a database or logs; only error codes are logged. |
| Anthropic API | Processes the redacted text, chosen topics and confidence answer. Retention follows Anthropic's policies and the operator's agreement, not LivedCare. Anthropic never receives the ZIP code. |
| Back to browser | The guarded result is returned and held in memory. Print, PDF and copy happen on the device. |

Other details:
- **Rate limiting:** a temporary, in-memory counter keyed by a hashed network address.
- **Hosting:** the platform may keep standard request logs.
- **Analytics:** none.
- **API keys:** server environment variables only.

The identifier checks (browser pause and server redaction) are **additional safeguards only**. They catch common formats (emails, US phone numbers, SSNs, numeric dates, labeled record or ID numbers, common street addresses, "my name is …"). They cannot detect every form of identifying information.

LivedCare does **not** claim to be HIPAA compliant, "completely private", never stored anywhere, or deleted immediately.

## Limitations

- **Not for real patient data yet.** This is a prototype for synthetic or de-identified information.

- **Resource data was reviewed from public sources, not confirmed with providers.** No service availability, capacity, or eligibility has been checked. The NYC Open Data provider is implemented but **disabled by default** until its dataset id and field names are confirmed against data.cityofnewyork.us.
- **Resource catalog** (`src/lib/resources/catalog-data.ts`, routing in `catalog.ts`): 57 records imported from the LivedCare NYC Resource Catalog (source information reviewed from public pages on December 1, 2026; no provider calls, applications, or eligibility checks). 40 are active and 17 are kept but inactive because their conditions (age, diagnosis, NYCHA residence, H+H patient status…) can't be confirmed without collecting sensitive information. Each concern shows at most three different kinds of help first, with more behind "More options". Narrow programs need the patient's own words (for example, Access-A-Ride needs a described disability-related transit difficulty, not just "no car"); prerequisites LivedCare can't confirm are shown as "If you have Medicaid…". Links go only to exact approved hosts and carry no patient data. Cards show "Source information reviewed", never "verified": `humanVerifiedOn` stays empty until a person confirms an entry with its provider. In NYC the general fallback is NYC311; elsewhere in New York State it is the 211 New York regional directory; outside New York it is 211.org.
- **Support signals** (`src/lib/resources/signals.ts`): the browser reads a few fixed topics from the patient's own words ("behind on rent", "can't afford the bus fare"). Only these ids, never the words, go to `/api/resources`. They never change the AI analysis.
- Resource options are NYC-only. Some concerns have no option for what the patient said (for example, an equipment cost with no assistive-device need, or a clinic-scheduling problem). Those get no "Find support" link; community concerns still see NYC311. Outside NYC, users get the 211 New York regional directory (elsewhere in New York State) or 211.org.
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

Edit `.env.local` and set `ANTHROPIC_API_KEY` (from https://console.anthropic.com/). Without a key, the app still runs, but it can't create a Care Plan Check; the guardrail tests and the evaluation page still work.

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

Runs the live model evaluation (~19 model calls). It needs a key, and it records results that `/evaluation` displays.

## Deployment (Vercel)

1. Push this repository to GitHub and import it at https://vercel.com/new. The framework is detected automatically.
2. In **Project → Settings → Environment Variables**, add `ANTHROPIC_API_KEY`. Optionally add `ENABLE_LIVE_EVALUATION=true` to allow the live-test button on `/evaluation` (each click costs ~19 model calls).
3. Deploy. The analysis route runs as a serverless function (`maxDuration` 120s; the live evaluation route uses 300s and may need a paid plan).

Never commit `.env.local`.

## Screenshots

| Landing | Results with journey rail (desktop) |
| --- | --- |
| ![Landing page with the "Before you begin" privacy notice](docs/screenshots/landing.png) | ![Care Plan Check summary with the desktop journey rail](docs/screenshots/results-desktop.png) |

| Feasibility map | Ask, don't assume | What would make this workable? |
| --- | --- | --- |
| ![Feasibility map separating "You told us" from inferred concerns](docs/screenshots/feasibility-map.png) | ![A language preference shown as needing clarification, not a barrier](docs/screenshots/ask-dont-assume.png) | ![Interactive ideas explorer that turns choices into questions](docs/screenshots/workable.png) |

| Where to get help | Printable discussion guide | Evaluation dashboard |
| --- | --- | --- |
| ![Resource listings grouped by the concerns the patient shared, with 211 fallback](docs/screenshots/where-to-get-help.png) | ![Printable summary labeled as a discussion guide, not medical advice](docs/screenshots/summary-print.png) | ![Responsible-AI evaluation dashboard](docs/screenshots/evaluation.png) |

Screenshots use the built-in synthetic examples.
