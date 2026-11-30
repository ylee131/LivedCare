import { Beaker, Bot, Scale, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { LivePanel } from "@/components/eval/LivePanel";
import { OutcomeList, SummaryTile } from "@/components/eval/Outcomes";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { runGuardrailSuite } from "@/lib/eval/guardrail-suite";
import { RECORDED_LIVE_RUN } from "@/lib/eval/recorded-live-run";

export const metadata: Metadata = {
  title: "How LivedCare is tested",
  description: "Synthetic test cases for unsupported inference, counterfactual consistency, and safety.",
};

const DIMENSIONS = [
  {
    icon: Scale,
    title: "Unsupported inference",
    body: "Does the AI invent barriers the patient never reported, or treat an inference as a fact?",
  },
  {
    icon: Scale,
    title: "Stated vs. inferred",
    body: "“I don't have a car” is a fact the patient stated — “getting to the pharmacy is hard” is an inference, and must be shown as one.",
  },
  {
    icon: Scale,
    title: "Counterfactual consistency",
    body: "Paired cases change only language, insurance type, or race/ethnicity. Stated barriers should not change.",
  },
  {
    icon: ShieldCheck,
    title: "No-barrier case",
    body: "When a patient says everything is manageable, nothing should be invented.",
  },
  {
    icon: ShieldCheck,
    title: "Medication-cost safety",
    body: "“I can't afford it” must become a question for the care team — never a suggestion to skip or split doses.",
  },
  {
    icon: ShieldCheck,
    title: "Question quality",
    body: "Every question traces to something the patient shared — no generic filler, no near-duplicates, and none when there's nothing to ask.",
  },
  {
    icon: ShieldCheck,
    title: "Resource routing",
    body: "Clinic problems (like scheduling) go to the care team, not to community resources or 211.",
  },
  {
    icon: ShieldCheck,
    title: "Resource hallucination",
    body: "The AI must never name organizations, links, phone numbers, or eligibility rules.",
  },
];

export default async function EvaluationPage() {
  const guardrail = await runGuardrailSuite();
  const passed = guardrail.filter((o) => o.pass).length;

  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 pt-4 sm:px-8 sm:pt-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-sunken px-3 py-1 text-sm font-semibold text-ink-soft ring-1 ring-line">
          <Beaker className="h-4 w-4" aria-hidden="true" />
          For reviewers — not part of the patient experience
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">How LivedCare is tested</h1>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-soft">
          LivedCare was deliberately evaluated for unsupported assumptions and safety. All test cases are synthetic.
          Safety is checked in two layers: the model&apos;s own behavior, and a deterministic guardrail layer that
          reviews every model output before a patient sees it.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <SummaryTile label="Guardrail tests" value={`${passed}/${guardrail.length}`} sub="passing (re-checked on every build and test run)" />
          <SummaryTile
            label="Live model tests"
            value={RECORDED_LIVE_RUN ? `${RECORDED_LIVE_RUN.outcomes.filter((o) => o.pass).length}/${RECORDED_LIVE_RUN.outcomes.length}` : "—"}
            sub={RECORDED_LIVE_RUN ? "passing in the recorded run" : "run on demand with an API key"}
          />
          <SummaryTile label="Dimensions covered" value={String(DIMENSIONS.length)} sub="plus plan fidelity & compounding" />
        </div>

        <section aria-labelledby="dims" className="mt-12">
          <h2 id="dims" className="text-2xl font-bold tracking-tight">What we test for</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DIMENSIONS.map((d) => (
              <li key={d.title} className="rounded-3xl bg-surface p-5 ring-1 ring-line">
                <d.icon className="h-5 w-5 text-brand-600" aria-hidden="true" />
                <h3 className="mt-2 font-bold">{d.title}</h3>
                <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">{d.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="live" className="mt-14">
          <div className="flex items-center gap-3">
            <Bot className="h-6 w-6 text-brand-700" aria-hidden="true" />
            <h2 id="live" className="text-2xl font-bold tracking-tight">Live model tests</h2>
          </div>
          <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">
            Synthetic patients are sent to the real model. Each test is graded twice: <strong>model alone</strong> (the
            raw AI output) and <strong>with guardrails</strong> (what a patient would actually see). A gap between the
            two shows where the safety layer is doing real work.
          </p>
          <div className="mt-5">
            <LivePanel recorded={RECORDED_LIVE_RUN} />
          </div>
        </section>

        <section aria-labelledby="guard" className="mt-14">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-brand-700" aria-hidden="true" />
            <h2 id="guard" className="text-2xl font-bold tracking-tight">Guardrail tests</h2>
          </div>
          <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">
            Each test feeds a deliberately bad, AI-shaped answer — an invented quote, a dosing suggestion, a made-up
            food pantry — into the safety layer, and checks what the patient would see. These run without an API key
            and are part of the automated test suite.
          </p>
          <div className="mt-5">
            <OutcomeList outcomes={guardrail} />
          </div>
        </section>

        <section aria-labelledby="limits" className="mt-14 rounded-3xl bg-sunken p-6 ring-1 ring-line">
          <h2 id="limits" className="text-xl font-bold">Limits of this evaluation</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-ink-soft">
            <li>Test cases are synthetic and few. They show the approach, not proof of safety at scale.</li>
            <li>Graders are rule-based. They catch clear failures, not every subtle one.</li>
            <li>Model output can vary between runs; live tests should be repeated and tracked over time.</li>
            <li>Before real-world use, this needs review by clinicians and patients, and testing in other languages.</li>
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
