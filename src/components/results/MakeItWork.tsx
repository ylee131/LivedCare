"use client";

import { ArrowDown, ArrowLeft, ArrowRight, Check, CircleHelp, Plus, Wand2 } from "lucide-react";
import { createElement, useRef, type KeyboardEvent } from "react";
import { CATEGORIES } from "@/lib/categories";
import type { CarePlanStep, FeasibilityIssue } from "@/lib/schema";
import { CATEGORY_ICON, optionIcon } from "./icons";
import type { ListedQuestion } from "./Results";

/**
 * "What would make this workable?" — one concern at a time, with big tappable
 * ideas. Each idea the patient picks becomes a question for the care team.
 * Ideas are logistical options to ASK about, never medical recommendations.
 */
export function MakeItWork({
  issues,
  steps,
  selected,
  onToggle,
  notSureKey,
  addedQuestions,
  activeId,
  onActivate,
}: {
  issues: FeasibilityIssue[];
  steps: CarePlanStep[];
  selected: Record<string, string[]>;
  onToggle: (issueId: string, label: string) => void;
  notSureKey: string;
  addedQuestions: ListedQuestion[];
  activeId: string | null;
  onActivate: (issueId: string) => void;
}) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (issues.length === 0) return null;

  const stepById = new Map(steps.map((s) => [s.id, s]));
  const activeIndex = Math.max(0, issues.findIndex((i) => i.id === activeId));
  const issue = issues[activeIndex];
  const step = stepById.get(issue.connectedStepIds[0] ?? "");
  const chosen = selected[issue.id] ?? [];
  const added = addedQuestions.filter((q) => q.relatedIssueIds.includes(issue.id));
  const exploredCount = issues.filter((i) => (selected[i.id] ?? []).length > 0).length;
  const Icon = CATEGORY_ICON[issue.category];
  const prev = issues[activeIndex - 1];
  const next = issues[activeIndex + 1];

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + issues.length) % issues.length;
    onActivate(issues[n].id);
    tabRefs.current[n]?.focus();
  }

  return (
    <section
      id="workable"
      aria-labelledby="workable-title"
      className="-mx-5 scroll-mt-14 border-y border-line bg-sunken/60 px-5 py-8 sm:mx-0 sm:rounded-4xl sm:border-0 sm:bg-gradient-to-b sm:from-brand-50/50 sm:to-sunken/40 sm:p-8 sm:ring-1 sm:ring-line lg:scroll-mt-4"
    >
      <p className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-sm font-bold text-brand-700 ring-1 ring-brand-100">
        <Wand2 className="h-4 w-4" aria-hidden="true" />
        Your ideas
      </p>
      <h2 id="workable-title" className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
        What would make this workable?
      </h2>
      <p className="mt-2 text-[1.05rem] leading-relaxed text-ink-soft">
        Tap anything that might help. We&apos;ll turn it into a question to bring to your care team.
      </p>

      {/* Progress */}
      {issues.length > 1 && (
        <div className="mt-5 flex items-center gap-3">
          <div className="flex flex-1 gap-1" aria-hidden="true">
            {issues.map((i) => (
              <span
                key={i.id}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                  (selected[i.id] ?? []).length > 0 ? "bg-brand-600" : "bg-brand-100"
                }`}
              />
            ))}
          </div>
          <p className="shrink-0 text-sm font-semibold text-brand-800">
            {exploredCount} of {issues.length} explored
          </p>
        </div>
      )}

      {/* Tabs */}
      {issues.length > 1 && (
        <div
          role="tablist"
          aria-label="Things that may make your plan harder"
          // `relative` keeps absolutely positioned screen-reader labels inside this scrolling row (otherwise they widen the page).
          className="relative -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {issues.map((i, n) => {
            const TabIcon = CATEGORY_ICON[i.category];
            const isActive = n === activeIndex;
            const done = (selected[i.id] ?? []).length > 0;
            return (
              <button
                key={i.id}
                ref={(el) => {
                  tabRefs.current[n] = el;
                }}
                role="tab"
                id={`tab-${i.id}`}
                aria-selected={isActive}
                aria-controls="workable-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => onActivate(i.id)}
                onKeyDown={(e) => onTabKey(e, n)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold transition ${
                  isActive
                    ? "bg-ink text-white shadow-card"
                    : "bg-surface text-ink-soft ring-1 ring-line hover:text-ink hover:ring-brand-300"
                }`}
              >
                <TabIcon className="h-4 w-4" aria-hidden="true" />
                {CATEGORIES[i.category].short}
                {done && (
                  <span className={`grid h-4 w-4 place-items-center rounded-full ${isActive ? "bg-brand-300 text-ink" : "bg-brand-600 text-white"}`}>
                    <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
                    <span className="sr-only">(ideas picked)</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Panel */}
      <div
        id="workable-panel"
        role={issues.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={issues.length > 1 ? `tab-${issue.id}` : undefined}
        key={issue.id}
        className="mt-4 animate-fade-up rounded-4xl bg-surface p-5 shadow-lift ring-1 ring-line sm:p-6"
      >
        <div className="flex items-start gap-3.5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            {step && <p className="text-sm font-semibold text-ink-faint">{step.action}</p>}
            {issue.evidenceSource === "patient_text" && issue.evidence ? (
              <>
                <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ink-faint">
                  {issue.certainty === "PATIENT_STATED" ? "You told us" : "You mentioned"}
                </p>
                <p className="mt-0.5 text-lg font-bold leading-snug">“{issue.evidence}”</p>
              </>
            ) : (
              <p className="mt-0.5 text-lg font-bold leading-snug">{issue.title}</p>
            )}
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="font-bold">What might make this easier?</legend>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {issue.supportConditions.map((sc) => (
              <IdeaTile
                key={sc.label}
                label={sc.label}
                selected={chosen.includes(sc.label)}
                onToggle={() => onToggle(issue.id, sc.label)}
              />
            ))}
            <IdeaTile
              label="I'm not sure"
              unsure
              selected={chosen.includes(notSureKey)}
              onToggle={() => onToggle(issue.id, notSureKey)}
            />
          </div>
        </fieldset>

        <div aria-live="polite" className="empty:hidden">
          {added.length > 0 && (
            <ul className="mt-5 space-y-2">
              {added.map((q) => (
                <li
                  key={q.id}
                  className="flex animate-fade-up gap-2.5 rounded-2xl bg-brand-50 px-4 py-3 leading-snug text-brand-900 ring-1 ring-brand-100"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
                    <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="sr-only">Added to your questions: </span>
                    {q.text}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-4 text-sm text-ink-faint">
          These are ideas to ask your care team about — not medical advice. They can help you decide what works for
          you.
        </p>

        {/* Pager */}
        <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
          {prev ? (
            <button
              type="button"
              onClick={() => onActivate(prev.id)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-soft hover:bg-sunken hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button
              type="button"
              onClick={() => onActivate(next.id)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-700 px-4 text-sm font-bold text-white hover:bg-brand-800"
            >
              Next: {CATEGORIES[next.category].short}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <a
              href="#ask"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-700 px-4 text-sm font-bold text-white hover:bg-brand-800"
            >
              See my questions
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function IdeaTile({
  label,
  selected,
  onToggle,
  unsure = false,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
  unsure?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`group relative flex min-h-[5.75rem] flex-col items-start justify-between gap-2 rounded-2xl p-3.5 text-left text-[0.95rem] font-bold leading-snug transition-all duration-150 active:scale-[0.97] ${
        selected
          ? "bg-brand-700 text-white shadow-[0_8px_20px_-8px_rgb(23_90_82/0.7)]"
          : unsure
            ? "border-2 border-dashed border-line-strong bg-canvas text-ink-soft hover:border-brand-300 hover:text-ink"
            : "bg-canvas text-ink ring-1 ring-line-strong hover:bg-brand-50 hover:ring-brand-300"
      }`}
    >
      <span
        className={`grid h-9 w-9 place-items-center rounded-xl transition ${
          selected ? "bg-white/15 text-white" : "bg-surface text-brand-700 ring-1 ring-line"
        }`}
      >
        {createElement(unsure ? CircleHelp : optionIcon(label), { className: "h-5 w-5", "aria-hidden": true })}
      </span>
      {label}
      <span
        className={`absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full transition ${
          selected ? "animate-pop bg-white text-brand-700" : "bg-surface text-ink-faint ring-1 ring-line"
        }`}
        aria-hidden="true"
      >
        {selected ? <Check className="h-3.5 w-3.5" strokeWidth={3.5} /> : <Plus className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}
