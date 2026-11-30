"use client";

import { Check, FlaskConical, MessagesSquare } from "lucide-react";
import { useId, useMemo, useState } from "react";
import type { CategoryId } from "@/lib/categories";
import { includedByDefault, prioritizeQuestions } from "@/lib/question-priority";
import type { ResourceSearchResult } from "@/lib/resources/types";
import type { AnalysisResult, CareTeamQuestion, StepStatus } from "@/lib/schema";
import type { FlowInput } from "../flow/CheckFlow";
import { Progress } from "../ui/Progress";
import { STATUS_META } from "../ui/StatusPill";
import { FeasibilityMap } from "./FeasibilityMap";
import { HowWeChecked } from "./HowWeChecked";
import { MakeItWork } from "./MakeItWork";
import { NextSteps } from "./NextSteps";
import { QuestionTray } from "./QuestionTray";
import { ResourcesSection, type SupportFocus } from "./ResourcesSection";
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

function scrollToId(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
}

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
  /** Explicit include/leave-out choices; anything not here uses its default. */
  const [choices, setChoices] = useState<Record<string, boolean>>({});
  const [note, setNote] = useState("");
  const [resources, setResources] = useState<ResourceSearchResult | null>(null);
  const [activeIdea, setActiveIdea] = useState<string | null>(null);
  const [supportFocus, setSupportFocus] = useState<SupportFocus | null>(null);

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

  // Presentation hierarchy only: every question stays available.
  const { first, more } = useMemo(() => prioritizeQuestions(allQuestions, result.issues), [allQuestions, result.issues]);
  const firstIds = useMemo(() => new Set(first.map((q) => q.id)), [first]);
  const isIncluded = (q: ListedQuestion) => choices[q.id] ?? includedByDefault(q, firstIds.has(q.id));
  const included = [...first, ...more].filter(isIncluded);

  const explored = useMemo(
    () => new Set(Object.entries(support).filter(([, v]) => v.length > 0).map(([k]) => k)),
    [support],
  );

  const toggleSupport = (issueId: string, label: string) =>
    setSupport((prev) => {
      const cur = prev[issueId] ?? [];
      return { ...prev, [issueId]: cur.includes(label) ? cur.filter((l) => l !== label) : [...cur, label] };
    });

  const toggleQuestion = (q: ListedQuestion) => setChoices((prev) => ({ ...prev, [q.id]: !isIncluded(q) }));

  function exploreFromMap(issueId: string) {
    setActiveIdea(issueId);
    scrollToId("workable");
  }

  function findSupport(category: CategoryId | null) {
    setSupportFocus((prev) => ({ category, n: (prev?.n ?? 0) + 1 }));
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

          {/* Hero: plan at a glance + what this is for */}
          <header
            id={heroId}
            className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-50 via-surface to-talk-bg/60 p-5 shadow-card ring-1 ring-brand-100 sm:p-7"
          >
            <h1 id={`${id}-h`} tabIndex={-1} className="text-3xl font-extrabold tracking-tight outline-none sm:text-4xl">
              Your Care Plan Check
            </h1>
            <p className="mt-2 text-lg leading-relaxed text-ink-soft">
              {noBarriers ? (
                "From what you shared, nothing stood out as hard right now."
              ) : (
                <>
                  <strong className="text-ink">
                    {needsTalk} of {result.steps.length} steps
                  </strong>{" "}
                  may be worth talking about with your care team.
                </>
              )}
            </p>

            <PlanGlance steps={result.steps} />

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-semibold">
              {(["discuss", "more_info", "workable"] as const)
                .filter((k) => counts[k] > 0)
                .map((k) => (
                  <span key={k} className={`inline-flex items-center gap-1.5 ${STATUS_META[k].ink}`}>
                    <span className={`h-2.5 w-2.5 rounded-full ${STATUS_META[k].dot}`} aria-hidden="true" />
                    {counts[k]} {counts[k] === 1 ? COUNT_LABEL[k].one : COUNT_LABEL[k].many}
                  </span>
                ))}
            </div>

            {/* Purpose: bring this back to a person */}
            <div className="mt-5 flex gap-3 rounded-2xl bg-surface/90 p-4 ring-1 ring-line">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <MessagesSquare className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold leading-snug">This is a conversation guide, not a new care plan.</p>
                <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">
                  LivedCare organized what you shared to help you prepare for a conversation with your healthcare
                  team. Your care team can help you decide how to address these concerns without compromising your
                  medical care.
                </p>
              </div>
            </div>

            {noBarriers && (
              <p className="mt-3 rounded-2xl bg-ok-bg/80 p-4 leading-relaxed text-ok-ink ring-1 ring-ok-line">
                You didn&apos;t mention anything that feels hard, so we didn&apos;t add any concerns. If something
                changes, you can always bring it up with your care team.
              </p>
            )}

            {result.source === "sample" && (
              <details className="group mt-4 text-sm text-ink-soft">
                <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-full bg-surface/80 px-3 font-semibold ring-1 ring-line">
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  Sample result
                </summary>
                <p className="mt-2 max-w-lg leading-relaxed">
                  Live AI isn&apos;t set up on this copy of LivedCare, so this example shows a pre-written result. It
                  went through the same safety checks as a live one.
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
              onFindSupport={findSupport}
            />
            {!noBarriers && (
              <NextSteps
                questionCount={included.length}
                roleCount={result.personnel.length}
                onAsk={() => scrollToId("ask")}
                onPeople={() => scrollToId("help")}
                onSupport={() => findSupport(null)}
              />
            )}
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
            <QuestionsSection
              first={first}
              more={more}
              isIncluded={isIncluded}
              onToggle={toggleQuestion}
              noBarriers={noBarriers}
            />
            {result.personnel.length > 0 && <WhoCanHelp personnel={result.personnel} />}
            <ResourcesSection
              categories={result.resourceCategories as CategoryId[]}
              result={resources}
              onResult={setResources}
              focus={supportFocus}
            />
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

/**
 * The plan as a row of stepping stones, colored by how workable each step looks.
 *
 * Layout note: this row scrolls sideways on narrow screens. `overflow-x: auto`
 * also clips vertically, so the row keeps padding on every side (≥ the 2px ring)
 * at all breakpoints, and circles never shrink. Previously the row had no top
 * padding and no side padding from `sm` up, which cropped the rings.
 * `relative` makes the row the containing block for the absolutely positioned
 * screen-reader labels, so they are clipped here instead of widening the page.
 */
function PlanGlance({ steps }: { steps: AnalysisResult["steps"] }) {
  const DOT: Record<StepStatus, string> = {
    workable: "bg-ok-bg text-ok-ink ring-ok-dot/50",
    discuss: "bg-talk-dot text-white ring-talk-dot/30",
    more_info: "bg-ask-bg text-ask-ink ring-ask-dot/60",
  };
  return (
    <nav
      aria-label="Your plan at a glance"
      className="relative -mx-5 mt-5 overflow-x-auto px-5 py-1.5 sm:-mx-1.5 sm:px-1.5"
    >
      <ol className="flex items-center">
        {steps.map((s, i) => (
          // Connectors flex between 8px and 32px so typical plans fit without scrolling; circles never shrink.
          <li key={s.id} className={`flex items-center ${i > 0 ? "max-w-[4.75rem] flex-1" : "shrink-0"}`}>
            {i > 0 && <span className="h-0.5 min-w-2 flex-1 bg-line-strong" aria-hidden="true" />}
            <a
              href={`#step-${s.id}`}
              data-circle
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-extrabold ring-2 transition-[filter] hover:brightness-95 ${DOT[s.status]}`}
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
