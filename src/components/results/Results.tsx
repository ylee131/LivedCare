"use client";

import { FlaskConical, PartyPopper } from "lucide-react";
import { useId, useMemo, useState } from "react";
import type { AnalysisResult, CareTeamQuestion } from "@/lib/schema";
import type { ResourceSearchResult } from "@/lib/resources/types";
import type { FlowInput } from "../flow/CheckFlow";
import { Progress } from "../ui/Progress";
import { STATUS_META } from "../ui/StatusPill";
import { HowWeChecked } from "./HowWeChecked";
import { ResourcesSection } from "./ResourcesSection";
import { Compounding, FeasibilityMap, PlanAtAGlance, QuestionsSection, WhoCanHelp, Workable } from "./sections";
import { SummarySheet } from "./SummarySheet";

export interface ListedQuestion extends CareTeamQuestion {
  origin: "core" | "support";
}

const NOT_SURE = "__not_sure__";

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
  const [support, setSupport] = useState<Record<string, string[]>>({});
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [resources, setResources] = useState<ResourceSearchResult | null>(null);

  const stepById = useMemo(() => new Map(result.steps.map((s) => [s.id, s])), [result.steps]);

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

  const counts = {
    discuss: result.steps.filter((s) => s.status === "discuss").length,
    more_info: result.steps.filter((s) => s.status === "more_info").length,
    workable: result.steps.filter((s) => s.status === "workable").length,
  };
  const noBarriers = result.issues.length === 0 && counts.discuss === 0 && counts.more_info === 0;

  return (
    <div className="animate-fade-up">
      <div className="print:hidden">
        <Progress step={3} label="Your Care Plan Check" />
        <h1 id={`${id}-h`} tabIndex={-1} className="text-3xl font-extrabold tracking-tight outline-none sm:text-4xl">
          Your Care Plan Check
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          {noBarriers
            ? "Here's your plan, step by step, and a summary you can bring to your next visit."
            : "Here are the parts of your plan that may be worth discussing with your care team."}
        </p>

        {result.source === "sample" && (
          <p className="mt-5 flex items-start gap-2 rounded-2xl bg-sunken p-4 text-[0.95rem] leading-relaxed text-ink-soft ring-1 ring-line">
            <FlaskConical className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint" aria-hidden="true" />
            <span>
              <strong className="text-ink">Sample result.</strong> Live AI isn&apos;t set up on this copy of CareBridge, so
              this example shows a pre-written result. It went through the same safety checks as a live one.
            </span>
          </p>
        )}

        {/* Overview */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          {(["discuss", "more_info", "workable"] as const).map((k) => (
            <div key={k} className={`rounded-2xl p-3 ring-1 sm:p-4 ${STATUS_META[k].bg} ${STATUS_META[k].line}`}>
              <p className={`text-2xl font-extrabold sm:text-3xl ${STATUS_META[k].ink}`}>{counts[k]}</p>
              <p className={`mt-0.5 text-[0.8rem] font-semibold leading-tight sm:text-sm ${STATUS_META[k].ink}`}>
                <span className="sr-only">{counts[k] === 1 ? "step" : "steps"}: </span>
                {STATUS_META[k].label}
              </p>
            </div>
          ))}
        </div>

        {noBarriers && (
          <div className="mt-6 flex gap-3 rounded-3xl bg-ok-bg p-5 text-ok-ink ring-1 ring-ok-line">
            <PartyPopper className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-lg font-bold">It sounds like this plan fits your life right now.</p>
              <p className="mt-1 leading-relaxed">
                You didn&apos;t mention anything that feels hard, so we didn&apos;t add any concerns. If something
                changes, you can come back anytime.
              </p>
            </div>
          </div>
        )}

        <nav aria-label="Sections on this page" className="mt-6 -mx-5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
          <ul className="flex w-max gap-2 text-sm font-semibold">
            {[
              ["plan", "My plan"],
              ...(noBarriers ? [] : [["map", "Plan & life"]]),
              ...(result.issues.length ? [["workable", "What would help"]] : []),
              ["ask", "What to ask"],
              ...(result.personnel.length ? [["help", "Who can help"]] : []),
              ["resources", "Resources"],
              ["summary", "My summary"],
            ].map(([anchor, label]) => (
              <li key={anchor}>
                <a
                  href={`#${anchor}`}
                  className="inline-flex min-h-10 items-center rounded-full bg-surface px-4 text-ink-soft ring-1 ring-line hover:text-ink hover:ring-brand-300"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 space-y-14">
          <PlanAtAGlance steps={result.steps} missing={result.missingInformation} />
          {!noBarriers && <FeasibilityMap steps={result.steps} issues={result.issues} />}
          {result.interactions.length > 0 && (
            <Compounding interactions={result.interactions} issues={result.issues} steps={result.steps} />
          )}
          {result.issues.length > 0 && (
            <Workable
              issues={result.issues}
              steps={result.steps}
              selected={support}
              onToggle={toggleSupport}
              notSureKey={NOT_SURE}
              addedQuestions={supportQuestions}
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
  );
}
