"use client";

import { ArrowRight, Check, ChevronDown, CircleHelp, Quote, Zap } from "lucide-react";
import { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import type { CarePlanStep, FeasibilityIssue, Interaction, MissingInfo, StepStatus } from "@/lib/schema";
import { CERTAINTY_META, CertaintyTag, STATUS_META } from "../ui/StatusPill";
import { CATEGORY_ICON } from "./icons";

/* ------------------------------------------------------------------ */
/* Small shared visual pieces                                          */
/* ------------------------------------------------------------------ */

const NODE: Record<StepStatus, string> = {
  workable: "bg-ok-bg text-ok-ink ring-ok-line",
  discuss: "bg-talk-bg text-talk-ink ring-talk-line",
  more_info: "bg-ask-bg text-ask-ink ring-ask-line",
};

/** A concern as a compact chip. Solid = the patient told us. Dashed = worth asking / not sure yet. */
export function ConcernChip({ issue }: { issue: FeasibilityIssue }) {
  const Icon = CATEGORY_ICON[issue.category];
  const stated = issue.certainty === "PATIENT_STATED";
  return (
    <span
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${
        stated
          ? "bg-talk-bg text-talk-ink ring-1 ring-talk-line"
          : "border-[1.5px] border-dashed border-ask-dot/60 bg-surface text-ask-ink"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {CATEGORIES[issue.category].short}
      {!stated && <CircleHelp className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />}
      <span className="sr-only">({CERTAINTY_META[issue.certainty].label})</span>
    </span>
  );
}

export function MapLegend({ statuses, stated, unsure }: { statuses: StepStatus[]; stated: boolean; unsure: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-ink-soft">
      {(["discuss", "more_info", "workable"] as const).filter((k) => statuses.includes(k)).map((k) => (
        <span key={k} className="inline-flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${STATUS_META[k].dot}`} aria-hidden="true" />
          {STATUS_META[k].label}
        </span>
      ))}
      {stated && (
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-5 rounded-full bg-talk-bg ring-1 ring-talk-line" aria-hidden="true" />
          You told us
        </span>
      )}
      {unsure && (
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-5 rounded-full border-[1.5px] border-dashed border-ask-dot/60" aria-hidden="true" />
          Worth asking
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The map                                                             */
/* ------------------------------------------------------------------ */

export function FeasibilityMap({
  steps,
  issues,
  interactions,
  missing,
  explored,
  onExplore,
}: {
  steps: CarePlanStep[];
  issues: FeasibilityIssue[];
  interactions: Interaction[];
  missing: MissingInfo[];
  /** Issue ids the patient has already picked options for. */
  explored: Set<string>;
  onExplore: (issueId: string) => void;
}) {
  const byId = new Map(issues.map((i) => [i.id, i]));
  const unlinked = issues.filter((i) => i.connectedStepIds.length === 0);
  const general = missing.filter((m) => !m.stepId);

  return (
    <section id="map" aria-labelledby="map-title" className="scroll-mt-6">
      <h2 id="map-title" className="text-2xl font-bold tracking-tight sm:text-[1.7rem]">
        How your plan fits your life
      </h2>
      <div className="mt-3">
        <MapLegend
          statuses={[...new Set(steps.map((s) => s.status))]}
          stated={issues.some((i) => i.certainty === "PATIENT_STATED")}
          unsure={issues.some((i) => i.certainty !== "PATIENT_STATED")}
        />
      </div>

      <ol className="mt-6">
        {steps.map((s, i) => (
          <StepNode
            key={s.id}
            step={s}
            index={i}
            last={i === steps.length - 1 && unlinked.length === 0}
            issues={s.issueIds.map((id) => byId.get(id)).filter((x): x is FeasibilityIssue => !!x)}
            firstStepFor={(issueId) => steps.findIndex((x) => x.issueIds.includes(issueId))}
            interactions={interactions.filter((x) => x.stepId === s.id)}
            issueById={byId}
            missing={missing.filter((m) => m.stepId === s.id)}
            explored={explored}
            onExplore={onExplore}
          />
        ))}
        {unlinked.length > 0 && (
          <li className="relative grid grid-cols-[2.75rem_1fr] gap-3 sm:grid-cols-[3.25rem_1fr] sm:gap-4">
            <div className="flex justify-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-sunken text-ink-soft ring-1 ring-line sm:h-12 sm:w-12">
                <Zap className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line sm:p-5">
              <h3 className="text-lg font-bold">Also on your mind</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {unlinked.map((issue) => (
                  <ConcernChip key={issue.id} issue={issue} />
                ))}
              </div>
              <div className="mt-3 space-y-3">
                {unlinked.map((issue) => (
                  <IssueDetail key={issue.id} issue={issue} />
                ))}
              </div>
            </div>
          </li>
        )}
      </ol>

      {general.length > 0 && (
        <div className="mt-2 rounded-3xl bg-ask-bg p-4 text-ask-ink ring-1 ring-ask-line sm:p-5">
          <p className="font-bold">Worth clarifying with your care team</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 leading-relaxed">
            {general.map((g) => (
              <li key={g.description}>{g.description}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 text-sm text-ink-faint">
        This only reflects what you shared. It is not a medical risk score. If a step looks different from your
        instructions, trust your care team.
      </p>
    </section>
  );
}

function StepNode({
  step,
  index,
  last,
  issues,
  firstStepFor,
  interactions,
  issueById,
  missing,
  explored,
  onExplore,
}: {
  step: CarePlanStep;
  index: number;
  last: boolean;
  issues: FeasibilityIssue[];
  firstStepFor: (issueId: string) => number;
  interactions: Interaction[];
  issueById: Map<string, FeasibilityIssue>;
  missing: MissingInfo[];
  explored: Set<string>;
  onExplore: (issueId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const m = STATUS_META[step.status];
  const hasDetail = issues.length > 0 || step.isAmbiguous || missing.length > 0;
  // Offer "What would help?" only where a concern first appears, to avoid repeating it.
  const explorable = issues.find((i) => i.supportConditions.length > 0 && firstStepFor(i.id) === index);
  const allExplored = !!explorable && explored.has(explorable.id);
  const detailId = `${step.id}-detail`;

  return (
    <li id={`step-${step.id}`} className="relative grid scroll-mt-6 grid-cols-[2.75rem_1fr] gap-3 pb-5 sm:grid-cols-[3.25rem_1fr] sm:gap-4">
      {/* Path rail + node */}
      <div className="relative flex justify-center">
        {!last && (
          <span
            className="absolute bottom-0 top-12 w-0 border-l-2 border-dashed border-line-strong sm:top-[3.25rem]"
            aria-hidden="true"
          />
        )}
        <span
          className={`relative grid h-11 w-11 place-items-center rounded-full text-lg font-extrabold ring-2 sm:h-12 sm:w-12 ${NODE[step.status]}`}
          aria-hidden="true"
        >
          {step.status === "workable" ? <Check className="h-5 w-5" strokeWidth={3} /> : index + 1}
        </span>
      </div>

      {/* Step card */}
      <article
        aria-label={`Step ${index + 1}: ${step.action} ${m.label}.`}
        className={`rounded-3xl bg-surface p-4 shadow-card ring-1 transition sm:p-5 ${
          step.status === "workable" ? "ring-line" : step.status === "discuss" ? "ring-talk-line" : "ring-ask-line"
        }`}
      >
        <p className={`flex items-center gap-1.5 text-[0.8rem] font-bold uppercase tracking-wide ${m.ink}`}>
          <span className={`h-2 w-2 rounded-full ${m.dot}`} aria-hidden="true" />
          {m.label}
        </p>
        <h3 className="mt-1 text-lg font-bold leading-snug sm:text-xl">{step.action}</h3>

        {/* Chips */}
        {(issues.length > 0 || step.isAmbiguous) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {issues.map((issue) => (
              <ConcernChip key={issue.id} issue={issue} />
            ))}
            {(step.isAmbiguous || missing.length > 0) && (
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-ask-bg px-3 text-sm font-semibold text-ask-ink">
                <CircleHelp className="h-4 w-4" aria-hidden="true" />
                Worth clarifying
              </span>
            )}
          </div>
        )}

        {issues.length === 0 && !step.isAmbiguous && missing.length === 0 && (
          <p className="mt-2 text-[0.95rem] text-ok-ink">Nothing you shared gets in the way here.</p>
        )}

        {/* Things add up */}
        {interactions.map((x, n) => (
          <div key={n} className="mt-3 rounded-2xl bg-gradient-to-r from-talk-bg to-talk-bg/40 p-3.5 ring-1 ring-talk-line">
            <p className="flex items-center gap-1.5 text-sm font-bold text-talk-ink">
              <Zap className="h-4 w-4" aria-hidden="true" />
              {x.issueIds
                .map((id) => issueById.get(id))
                .filter((i): i is FeasibilityIssue => !!i)
                .map((i) => CATEGORIES[i.category].short)
                .join(" + ")}{" "}
              add up here
            </p>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink">{x.explanation}</p>
          </div>
        ))}

        {/* Actions */}
        {(hasDetail || explorable) && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {explorable && (
              <button
                type="button"
                onClick={() => onExplore(explorable.id)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold transition active:scale-[0.97] ${
                  allExplored
                    ? "bg-ok-bg text-ok-ink ring-1 ring-ok-line"
                    : "bg-brand-50 text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100"
                }`}
              >
                {allExplored ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                {allExplored ? "Ideas picked" : "What would help?"}
                {!allExplored && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            )}
            {hasDetail && (
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls={detailId}
                className="inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 text-sm font-semibold text-ink-soft hover:bg-sunken hover:text-ink"
              >
                {open ? "Hide details" : "Why?"}
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* Details */}
        {hasDetail && (
          <div id={detailId} hidden={!open} className="mt-3 space-y-3 border-t border-line pt-3">
            {issues.map((issue) => {
              const first = firstStepFor(issue.id);
              return first < index ? (
                <p key={issue.id} className="text-[0.95rem] text-ink-soft">
                  <span className="font-semibold text-ink">{issue.title}</span> — see step {first + 1}.
                </p>
              ) : (
                <IssueDetail key={issue.id} issue={issue} />
              );
            })}
            {(step.clarificationNote || missing.length > 0) && (
              <div className="rounded-2xl bg-ask-bg px-3.5 py-3 text-[0.95rem] leading-relaxed text-ask-ink">
                <p className="font-bold">Worth clarifying with your care team</p>
                {step.clarificationNote && <p className="mt-0.5">{step.clarificationNote}</p>}
                {missing.map((x) => (
                  <p key={x.description} className="mt-0.5">
                    {x.description}
                  </p>
                ))}
              </div>
            )}
            <p className="text-xs text-ink-faint">From your care plan: “{step.sourceText}”</p>
          </div>
        )}
      </article>
    </li>
  );
}

function IssueDetail({ issue }: { issue: FeasibilityIssue }) {
  const label =
    issue.evidenceSource === "patient_text"
      ? "You said"
      : issue.evidenceSource === "selected_topic"
        ? "You chose to think about"
        : "Your care plan says";
  const quoted = issue.evidenceSource !== "selected_topic";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <CertaintyTag certainty={issue.certainty} />
        <p className="font-bold leading-snug">{issue.title}</p>
      </div>
      {issue.evidence && (
        <p className="mt-2 flex gap-2 rounded-xl bg-canvas px-3 py-2 text-[0.95rem] leading-relaxed ring-1 ring-line">
          <Quote className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
          <span>
            <span className="font-semibold text-ink-soft">{label}: </span>
            {quoted ? `“${issue.evidence}”` : issue.evidence}
          </span>
        </p>
      )}
      <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">{issue.whyItMayMatter}</p>
    </div>
  );
}
