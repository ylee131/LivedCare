"use client";

import { Check, FlaskConical, PartyPopper } from "lucide-react";
import { useId, useMemo, useState } from "react";
import type { AnalysisResult, CareTeamQuestion, StepStatus } from "@/lib/schema";
import type { ResourceSearchResult } from "@/lib/resources/types";
import type { FlowInput } from "../flow/CheckFlow";
import { Progress } from "../ui/Progress";
import { STATUS_META } from "../ui/StatusPill";
import { FeasibilityMap } from "./FeasibilityMap";
import { HowWeChecked } from "./HowWeChecked";
import { MakeItWork } from "./MakeItWork";
import { QuestionTray } from "./QuestionTray";
import { ResourcesSection } from "./ResourcesSection";
import { QuestionsSection, WhoCanHelp } from "./sections";
import { SummarySheet } from "./SummarySheet";

export interface ListedQuestion extends CareTeamQuestion {
  origin: "core" | "support";
}

const NOT_SURE = "__not_sure__";

const COUNT_LABEL: Record<StepStatus, { one: string; many: string }> = {
  discuss: { one: "worth discussing", many: "worth discussing" },
  more_info: { one: "needs more information", many: "need more information" },
  workable: { one: "looks workable", many: "look workable" },
};

export function Results({
  result,
  input,
  onStartOver,
}: {
  result: AnalysisResult;
  input: FlowInput;
  onStartOver: () => void;
}) {
  const id = useId();
  const heroId = `${id}-hero`;
  const [support, setSupport] = useState<Record<string, string[]>>({});
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [resources, setResources] = useState<ResourceSearchResult | null>(null);
  const [activeIdea, setActiveIdea] = useState<string | null>(null);

  const stepById = useMemo(() => new Map(result.steps.map((s) => [s.id, s])), [result.steps]);

  // Concerns the patient can explore ideas for, in the order of their plan.
  const explorable = useMemo(() => {
    const order = (i: (typeof result.issues)[number]) => {
      const idx = result.steps.findIndex((s) => s.id === i.connectedStepIds[0]);
      return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
    };
    return result.issues.filter((i) => i.supportConditions.length > 0).sort((a, b) => order(a) - order(b));
  }, [result]);

  // Questions that come from the patient's "what would make this workable" choices.
  const supportQuestions: ListedQuestion[] = useMemo(() => {
    const out: ListedQuestion[] = [];
    for (const issue of result.issues) {
      for (const label of support[issue.id] ?? []) {
        if (label === NOT_SURE) {
          const step = stepById.get(issue.connectedStepIds[0] ?? "");
          out.push({
            id: `s-${issue.id}-unsure`,
            origin: "support",
            relatedIssueIds: [issue.id],
            text: step
              ? `I'm not sure what would make “${step.action.replace(/[.]$/, "")}” easier for me. Who could help me figure it out?`
              : `I'm not sure what would help with ${issue.title.toLowerCase()}. Who could help me figure it out?`,
          });
          continue;
        }
        const sc = issue.supportConditions.find((c) => c.label === label);
        if (sc) out.push({ id: `s-${issue.id}-${label}`, origin: "support", relatedIssueIds: [issue.id], text: sc.question });
      }
    }
    return out;
  }, [result.issues, support, stepById]);

  const allQuestions: ListedQuestion[] = useMemo(() => {
    const seen = new Set<string>();
    return [...result.questions.map((q) => ({ ...q, origin: "core" as const })), ...supportQuestions].filter((q) => {
      const k = q.text.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [result.questions, supportQuestions]);

  const included = allQuestions.filter((q) => !excluded.has(q.id));
  const explored = useMemo(
    () => new Set(Object.entries(support).filter(([, v]) => v.length > 0).map(([k]) => k)),
    [support],
  );

  const toggleSupport = (issueId: string, label: string) =>
    setSupport((prev) => {
      const cur = prev[issueId] ?? [];
      return { ...prev, [issueId]: cur.includes(label) ? cur.filter((l) => l !== label) : [...cur, label] };
    });

  const toggleQuestion = (qid: string) =>
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(qid)) next.delete(qid);
      else next.add(qid);
      return next;
    });

  function exploreFromMap(issueId: string) {
    setActiveIdea(issueId);
    requestAnimationFrame(() => document.getElementById("workable")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const counts: Record<StepStatus, number> = {
    discuss: result.steps.filter((s) => s.status === "discuss").length,
    more_info: result.steps.filter((s) => s.status === "more_info").length,
    workable: result.steps.filter((s) => s.status === "workable").length,
  };
  const needsTalk = counts.discuss + counts.more_info;
  const noBarriers = result.issues.length === 0 && needsTalk === 0;

  return (
    <>
    <div className="animate-fade-up">
      <div className="print:hidden">
        <Progress step={3} label="Your Care Plan Check" />

        {/* Hero: plan at a glance */}
        <header
          id={heroId}
          className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-50 via-surface to-talk-bg/60 p-5 shadow-card ring-1 ring-brand-100 sm:p-7"
        >
          <h1 id={`${id}-h`} tabIndex={-1} className="text-3xl font-extrabold tracking-tight outline-none sm:text-4xl">
            Your Care Plan Check
          </h1>
          <p className="mt-2 text-lg leading-relaxed text-ink-soft">
            {noBarriers ? (
              "Good news — your plan sounds like it fits your life right now."
            ) : (
              <>
                <strong className="text-ink">
                  {needsTalk} of {result.steps.length} steps
                </strong>{" "}
                may be worth talking about. Here&apos;s what we noticed — and what might help.
              </>
            )}
          </p>

          <PlanGlance steps={result.steps} />

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-semibold">
            {(["discuss", "more_info", "workable"] as const)
              .filter((k) => counts[k] > 0)
              .map((k) => (
                <span key={k} className={`inline-flex items-center gap-1.5 ${STATUS_META[k].ink}`}>
                  <span className={`h-2.5 w-2.5 rounded-full ${STATUS_META[k].dot}`} aria-hidden="true" />
                  {counts[k]} {counts[k] === 1 ? COUNT_LABEL[k].one : COUNT_LABEL[k].many}
                </span>
              ))}
          </div>

          {noBarriers && (
            <p className="mt-5 flex gap-3 rounded-2xl bg-ok-bg/80 p-4 leading-relaxed text-ok-ink ring-1 ring-ok-line">
              <PartyPopper className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              You didn&apos;t mention anything that feels hard, so we didn&apos;t add any concerns. If something changes,
              come back anytime.
            </p>
          )}

          {result.source === "sample" && (
            <details className="group mt-4 text-sm text-ink-soft">
              <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-full bg-surface/80 px-3 font-semibold ring-1 ring-line">
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                Sample result
              </summary>
              <p className="mt-2 max-w-lg leading-relaxed">
                Live AI isn&apos;t set up on this copy of LivedCare, so this example shows a pre-written result. It went
                through the same safety checks as a live one.
              </p>
            </details>
          )}
        </header>

        <div className="mt-12 space-y-14">
          <FeasibilityMap
            steps={result.steps}
            issues={result.issues}
            interactions={result.interactions}
            missing={result.missingInformation}
            explored={explored}
            onExplore={exploreFromMap}
          />
          {explorable.length > 0 && (
            <MakeItWork
              issues={explorable}
              steps={result.steps}
              selected={support}
              onToggle={toggleSupport}
              notSureKey={NOT_SURE}
              addedQuestions={supportQuestions}
              activeId={activeIdea}
              onActivate={setActiveIdea}
            />
          )}
          <QuestionsSection questions={allQuestions} excluded={excluded} onToggle={toggleQuestion} noBarriers={noBarriers} />
          {result.personnel.length > 0 && <WhoCanHelp personnel={result.personnel} />}
          <ResourcesSection categories={result.resourceCategories} result={resources} onResult={setResources} />
        </div>
      </div>

      <SummarySheet
        result={result}
        questions={included}
        note={note}
        onNote={setNote}
        resources={resources?.resources ?? []}
        onStartOver={onStartOver}
        input={input}
      />

      <HowWeChecked result={result} />
    </div>
    {/* Outside the animated wrapper: a transformed ancestor would break position: fixed. */}
    <QuestionTray count={included.length} heroId={heroId} />
    </>
  );
}

/** The plan as a row of stepping stones, colored by how workable each step looks. */
function PlanGlance({ steps }: { steps: AnalysisResult["steps"] }) {
  const DOT: Record<StepStatus, string> = {
    workable: "bg-ok-bg text-ok-ink ring-ok-dot/50",
    discuss: "bg-talk-dot text-white ring-talk-dot/30",
    more_info: "bg-ask-bg text-ask-ink ring-ask-dot/60",
  };
  return (
    <nav aria-label="Your plan at a glance" className="-mx-5 mt-6 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
      <ol className="flex min-w-max items-center">
        {steps.map((s, i) => (
          <li key={s.id} className="flex items-center">
            {i > 0 && <span className="h-0.5 w-5 bg-line-strong sm:w-8" aria-hidden="true" />}
            <a
              href={`#step-${s.id}`}
              className={`grid h-11 w-11 place-items-center rounded-full text-base font-extrabold ring-2 transition hover:scale-105 ${DOT[s.status]}`}
            >
              {s.status === "workable" ? <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" /> : i + 1}
              <span className="sr-only">
                Step {i + 1}: {s.action} — {STATUS_META[s.status].label}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
