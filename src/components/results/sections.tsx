"use client";

import {
  CheckCircle2,
  HelpCircle,
  Layers,
  ListChecks,
  MessageCircleQuestion,
  Plus,
  Quote,
  Route,
  Users,
  Wand2,
} from "lucide-react";
import type { ReactNode } from "react";
import { CATEGORIES } from "@/lib/categories";
import type {
  CarePlanStep,
  FeasibilityIssue,
  Interaction,
  MissingInfo,
  PersonnelSuggestion,
} from "@/lib/schema";
import { ToggleChip } from "../ui/Chip";
import { CERTAINTY_META, CertaintyTag, STATUS_META, StatusPill } from "../ui/StatusPill";
import type { ListedQuestion } from "./Results";

export function Section({
  id,
  icon,
  title,
  intro,
  children,
}: {
  id: string;
  icon: ReactNode;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
          {icon}
        </span>
        <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight">
          {title}
        </h2>
      </div>
      {intro && <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-soft">{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* A. Plan at a glance                                                  */
/* ------------------------------------------------------------------ */

export function PlanAtAGlance({ steps, missing }: { steps: CarePlanStep[]; missing: MissingInfo[] }) {
  const general = missing.filter((m) => !m.stepId);
  return (
    <Section id="plan" icon={<ListChecks className="h-5 w-5" aria-hidden="true" />} title="Your plan at a glance">
      <ol className="space-y-2.5">
        {steps.map((s, i) => {
          const m = missing.filter((x) => x.stepId === s.id);
          return (
            <li key={s.id} className="flex gap-4 rounded-2xl bg-surface p-4 ring-1 ring-line">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sunken text-sm font-bold text-ink-soft">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[1.05rem] font-semibold leading-snug">{s.action}</p>
                {(s.isAmbiguous || m.length > 0) && (
                  <div className="mt-2 rounded-xl bg-ask-bg px-3 py-2 text-[0.95rem] text-ask-ink">
                    <p className="font-bold">Worth clarifying with your care team</p>
                    {s.clarificationNote && <p className="mt-0.5 leading-relaxed">{s.clarificationNote}</p>}
                    {m.map((x) => (
                      <p key={x.description} className="mt-0.5 leading-relaxed">
                        {x.description}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {general.length > 0 && (
        <div className="mt-3 rounded-2xl bg-ask-bg p-4 text-ask-ink ring-1 ring-ask-line">
          <p className="font-bold">Worth clarifying with your care team</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {general.map((g) => (
              <li key={g.description}>{g.description}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-3 text-sm text-ink-faint">
        These steps come from what you entered. If anything looks wrong, trust your care team&apos;s instructions.
      </p>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* B. Feasibility map                                                   */
/* ------------------------------------------------------------------ */

function Evidence({ issue }: { issue: FeasibilityIssue }) {
  if (!issue.evidence) return null;
  const label =
    issue.evidenceSource === "patient_text"
      ? "You said"
      : issue.evidenceSource === "selected_topic"
        ? "You chose to think about"
        : "Your care plan says";
  const quoted = issue.evidenceSource !== "selected_topic";
  return (
    <div className="mt-2 flex gap-2 rounded-xl bg-canvas px-3 py-2 text-[0.95rem] ring-1 ring-line">
      <Quote className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
      <p className="leading-relaxed">
        <span className="font-semibold text-ink-soft">{label}: </span>
        <span className="text-ink">{quoted ? `“${issue.evidence}”` : issue.evidence}</span>
      </p>
    </div>
  );
}

function IssueBlock({ issue }: { issue: FeasibilityIssue }) {
  return (
    <div className="rounded-2xl bg-surface p-4 ring-1 ring-line">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-sunken px-2 py-0.5 text-xs font-bold text-ink-soft">
          {CATEGORIES[issue.category].label}
        </span>
        <CertaintyTag certainty={issue.certainty} />
      </div>
      <p className="mt-2 font-bold leading-snug">{issue.title}</p>
      <Evidence issue={issue} />
      <p className="mt-2 leading-relaxed text-ink-soft">{issue.whyItMayMatter}</p>
    </div>
  );
}

export function FeasibilityMap({ steps, issues }: { steps: CarePlanStep[]; issues: FeasibilityIssue[] }) {
  const byId = new Map(issues.map((i) => [i.id, i]));
  const unlinked = issues.filter((i) => i.connectedStepIds.length === 0);
  return (
    <Section
      id="map"
      icon={<Route className="h-5 w-5" aria-hidden="true" />}
      title="How your plan fits your life"
      intro="Each step of your plan, next to anything you shared that might make it harder."
    >
      <Legend />
      <div className="mt-4 space-y-4">
        {steps.map((s, i) => {
          const firstStepFor = (issueId: string) => steps.findIndex((x) => x.issueIds.includes(issueId));
          const m = STATUS_META[s.status];
          const linked = s.issueIds.map((id) => byId.get(id)!).filter(Boolean);
          return (
            <article
              key={s.id}
              aria-label={`Step ${i + 1}: ${s.action}. ${m.label}.`}
              className={`relative overflow-hidden rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line`}
            >
              <span className={`absolute inset-y-0 left-0 w-1.5 ${m.dot}`} aria-hidden="true" />
              <div className="flex flex-col gap-3 pl-1 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-ink-faint">Step {i + 1}</p>
                  <h3 className="mt-0.5 text-lg font-bold leading-snug">{s.action}</h3>
                </div>
                <StatusPill status={s.status} />
              </div>
              {linked.length === 0 ? (
                <p className="mt-3 flex items-center gap-2 pl-1 text-[0.95rem] text-ok-ink">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {s.isAmbiguous
                    ? "No barrier identified — but some details may be worth clarifying."
                    : "No barrier identified from what you shared."}
                </p>
              ) : (
                <div className="mt-4 space-y-3 pl-1">
                  {linked.map((issue) => {
                    const first = firstStepFor(issue.id);
                    return first < i ? (
                      <p key={issue.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-canvas px-4 py-3 ring-1 ring-line">
                        <CertaintyTag certainty={issue.certainty} />
                        <span className="font-semibold">{issue.title}</span>
                        <span className="text-ink-faint">— see step {first + 1}</span>
                      </p>
                    ) : (
                      <IssueBlock key={issue.id} issue={issue} />
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
        {unlinked.length > 0 && (
          <article className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
            <h3 className="text-lg font-bold">Other things you mentioned</h3>
            <div className="mt-3 space-y-3">
              {unlinked.map((issue) => (
                <IssueBlock key={issue.id} issue={issue} />
              ))}
            </div>
          </article>
        )}
      </div>
    </Section>
  );
}

function Legend() {
  return (
    <details className="group rounded-2xl bg-sunken/70 px-4 py-3 text-[0.95rem] ring-1 ring-line">
      <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 font-semibold text-ink-soft">
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
        What do these labels mean?
      </summary>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {(["workable", "discuss", "more_info"] as const).map((k) => (
          <div key={k}>
            <dt>
              <StatusPill status={k} className="!text-xs" />
            </dt>
            <dd className="mt-1 text-ink-soft">
              {k === "workable" && "Nothing you shared suggests this step will be hard."}
              {k === "discuss" && "You told us something that may make this step hard."}
              {k === "more_info" && "There may be something to ask about, or a detail that isn't clear yet."}
            </dd>
          </div>
        ))}
        {(["PATIENT_STATED", "POSSIBLE", "NEEDS_CLARIFICATION"] as const).map((c) => (
          <div key={c}>
            <dt>
              <CertaintyTag certainty={c} />
            </dt>
            <dd className="mt-1 text-ink-soft">{CERTAINTY_META[c].help}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-ink-faint">This is not a medical risk score. It only reflects what you shared.</p>
    </details>
  );
}

/* ------------------------------------------------------------------ */
/* C. Compounding barriers                                              */
/* ------------------------------------------------------------------ */

export function Compounding({
  interactions,
  issues,
  steps,
}: {
  interactions: Interaction[];
  issues: FeasibilityIssue[];
  steps: CarePlanStep[];
}) {
  const issueById = new Map(issues.map((i) => [i.id, i]));
  const stepById = new Map(steps.map((s) => [s.id, s]));
  return (
    <Section
      id="adds-up"
      icon={<Layers className="h-5 w-5" aria-hidden="true" />}
      title="When things add up"
      intro="Some steps may be harder because more than one thing gets in the way at the same time."
    >
      <div className="space-y-4">
        {interactions.map((x, n) => (
          <article key={n} className="rounded-3xl bg-talk-bg p-5 ring-1 ring-talk-line">
            <div className="flex flex-wrap items-center gap-2">
              {x.issueIds.map((id, k) => (
                <span key={id} className="inline-flex items-center gap-2">
                  {k > 0 && <Plus className="h-4 w-4 text-talk-ink" aria-label="and" />}
                  <span className="rounded-xl bg-surface px-3 py-1.5 text-sm font-bold text-talk-ink ring-1 ring-talk-line">
                    {CATEGORIES[issueById.get(id)!.category].label}
                  </span>
                </span>
              ))}
            </div>
            <p className="mt-3 text-sm font-bold uppercase tracking-wide text-talk-ink">
              Affects: {stepById.get(x.stepId)?.action}
            </p>
            <p className="mt-2 text-[1.05rem] leading-relaxed text-ink">{x.explanation}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* D. What would make this workable?                                    */
/* ------------------------------------------------------------------ */

export function Workable({
  issues,
  steps,
  selected,
  onToggle,
  notSureKey,
  addedQuestions,
}: {
  issues: FeasibilityIssue[];
  steps: CarePlanStep[];
  selected: Record<string, string[]>;
  onToggle: (issueId: string, label: string) => void;
  notSureKey: string;
  addedQuestions: ListedQuestion[];
}) {
  const stepById = new Map(steps.map((s) => [s.id, s]));
  const relevant = issues.filter((i) => i.supportConditions.length > 0);
  if (relevant.length === 0) return null;
  return (
    <Section
      id="workable"
      icon={<Wand2 className="h-5 w-5" aria-hidden="true" />}
      title="What would make this workable?"
      intro={
        <>
          Pick anything that might help. We&apos;ll turn your choices into questions.{" "}
          <span className="text-ink-faint">These are options to ask about — not medical recommendations.</span>
        </>
      }
    >
      <div className="space-y-4">
        {relevant.map((issue) => {
          const step = stepById.get(issue.connectedStepIds[0] ?? "");
          const chosen = selected[issue.id] ?? [];
          const added = addedQuestions.filter((q) => q.relatedIssueIds.includes(issue.id));
          return (
            <article key={issue.id} className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
              <dl className="grid gap-3 sm:grid-cols-2">
                {step && (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-ink-faint">Care-plan step</dt>
                    <dd className="mt-1 font-semibold">{step.action}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                    {issue.evidenceSource === "patient_text" ? "You told us" : "Worth thinking about"}
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {issue.evidenceSource === "patient_text" && issue.evidence ? `“${issue.evidence}”` : issue.title}
                  </dd>
                </div>
              </dl>
              <fieldset className="mt-5">
                <legend className="font-bold">What might make this easier?</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {issue.supportConditions.map((sc) => (
                    <ToggleChip
                      key={sc.label}
                      size="sm"
                      label={sc.label}
                      selected={chosen.includes(sc.label)}
                      onToggle={() => onToggle(issue.id, sc.label)}
                    />
                  ))}
                  <ToggleChip
                    size="sm"
                    label="I'm not sure"
                    selected={chosen.includes(notSureKey)}
                    onToggle={() => onToggle(issue.id, notSureKey)}
                  />
                </div>
              </fieldset>
              <div aria-live="polite">
                {added.length > 0 && (
                  <div className="mt-4 rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-100">
                    <p className="text-sm font-bold text-brand-800">Added to your questions</p>
                    <ul className="mt-1.5 space-y-1.5">
                      {added.map((q) => (
                        <li key={q.id} className="flex gap-2 leading-snug text-brand-900">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                          {q.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* E. What should I ask?                                                */
/* ------------------------------------------------------------------ */

export function QuestionsSection({
  questions,
  excluded,
  onToggle,
  noBarriers,
}: {
  questions: ListedQuestion[];
  excluded: Set<string>;
  onToggle: (id: string) => void;
  noBarriers: boolean;
}) {
  return (
    <Section
      id="ask"
      icon={<MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />}
      title="What should I ask?"
      intro={questions.length ? "Uncheck anything you don't want in your summary." : undefined}
    >
      {questions.length === 0 ? (
        <div className="rounded-3xl bg-surface p-6 text-center ring-1 ring-line">
          <p className="text-lg font-semibold">No questions needed right now.</p>
          <p className="mx-auto mt-1 max-w-md leading-relaxed text-ink-soft">
            {noBarriers
              ? "You didn't mention anything that feels hard. You can still add a note for your care team in your summary below."
              : "Choose options above to add questions, or add a note in your summary below."}
          </p>
        </div>
      ) : (
        <fieldset>
          <legend className="sr-only">Questions I want to ask</legend>
          <ul className="space-y-2.5">
            {questions.map((q) => {
              const checked = !excluded.has(q.id);
              return (
                <li key={q.id}>
                  <label
                    className={`flex min-h-14 cursor-pointer gap-3 rounded-2xl p-4 ring-1 transition has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-500 ${
                      checked ? "bg-surface ring-line-strong" : "bg-sunken/60 ring-line"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggle(q.id)}
                      className="mt-0.5 h-6 w-6 shrink-0 rounded-md accent-brand-700"
                    />
                    <span className={`text-[1.05rem] leading-snug ${checked ? "font-semibold text-ink" : "text-ink-faint line-through"}`}>
                      {q.text}
                      {q.origin === "support" && (
                        <span className="ml-2 inline-block rounded-md bg-brand-50 px-1.5 py-0.5 align-middle text-xs font-bold text-brand-700 no-underline">
                          From your choices
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* F. Who can help?                                                     */
/* ------------------------------------------------------------------ */

export function WhoCanHelp({ personnel }: { personnel: PersonnelSuggestion[] }) {
  return (
    <Section
      id="help"
      icon={<Users className="h-5 w-5" aria-hidden="true" />}
      title="People who may be able to help"
      intro="These are kinds of roles, not specific people. Not every clinic has every role — you can ask your care team who is the right person."
    >
      <ul className="grid gap-3 sm:grid-cols-2">
        {personnel.map((p) => (
          <li key={p.role} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
            <p className="text-[1.05rem] font-bold">{p.role}</p>
            <p className="mt-1 text-sm font-semibold text-brand-700">May help with: {p.categories.join(", ")}</p>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">{p.reasons[0]}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
