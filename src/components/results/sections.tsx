"use client";

import {
  Apple,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  HandCoins,
  HeartHandshake,
  Languages,
  type LucideIcon,
  MessageCircleQuestion,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
  Users,
} from "lucide-react";
import { createElement, type ReactNode } from "react";
import { roleDescription } from "@/lib/categories";
import { prioritizePeople } from "@/lib/people-priority";
import type { PersonnelSuggestion } from "@/lib/schema";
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
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 lg:scroll-mt-8">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
          {icon}
        </span>
        <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight">
          {title}
        </h2>
      </div>
      {intro && <p className="mt-2.5 text-[1.02rem] leading-relaxed text-ink-soft">{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Questions to bring to your care team                                 */
/* ------------------------------------------------------------------ */

function QuestionRow({
  q,
  included,
  onToggle,
}: {
  q: ListedQuestion;
  included: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="animate-fade-up">
      <label
        className={`flex min-h-14 cursor-pointer items-start gap-3.5 rounded-2xl p-4 transition has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-500 ${
          included
            ? "border-2 border-transparent bg-surface shadow-card ring-1 ring-line"
            : "border-2 border-dashed border-line-strong bg-transparent"
        }`}
      >
        <input type="checkbox" checked={included} onChange={onToggle} className="sr-only" />
        <span
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg transition ${
            included ? "bg-brand-700 text-white" : "bg-surface ring-2 ring-line-strong"
          }`}
          aria-hidden="true"
        >
          {included && <Check className="h-4 w-4" strokeWidth={3.5} />}
        </span>
        <span className={`min-w-0 flex-1 text-[1.05rem] leading-snug ${included ? "font-semibold text-ink" : "text-ink-soft"}`}>
          {q.text}
        </span>
        {q.origin === "support" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-brand-100">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Your idea
          </span>
        )}
      </label>
    </li>
  );
}

export function QuestionsSection({
  first,
  more,
  isIncluded,
  onToggle,
  noBarriers,
}: {
  first: ListedQuestion[];
  more: ListedQuestion[];
  isIncluded: (q: ListedQuestion) => boolean;
  onToggle: (q: ListedQuestion) => void;
  noBarriers: boolean;
}) {
  const total = first.length + more.length;
  const kept = [...first, ...more].filter(isIncluded).length;
  const moreKept = more.filter(isIncluded).length;
  return (
    <Section
      id="ask"
      icon={<MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />}
      title="Questions to bring to your care team"
      intro={
        total
          ? `Checked questions go in your summary (${kept} now). Tap one to add or remove it.`
          : undefined
      }
    >
      {total === 0 ? (
        <div className="rounded-3xl bg-surface p-6 text-center ring-1 ring-line">
          <p className="text-lg font-semibold">No questions needed right now.</p>
          <p className="mx-auto mt-1 max-w-md leading-relaxed text-ink-soft">
            {noBarriers
              ? "You can still add a note for your care team in your summary below."
              : "Pick ideas above to add questions, or add a note in your summary below."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <fieldset>
            <legend className="text-lg font-bold">Questions I may want to ask first</legend>
            <ul className="mt-3 space-y-2.5">
              {first.map((q) => (
                <QuestionRow key={q.id} q={q} included={isIncluded(q)} onToggle={() => onToggle(q)} />
              ))}
            </ul>
          </fieldset>

          {more.length > 0 && (
            <details className="group rounded-3xl bg-sunken/60 ring-1 ring-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 py-3 font-bold">
                <span className="flex-1">
                  More questions I could ask
                  <span className="ml-2 font-semibold text-ink-faint">({more.length})</span>
                  {moreKept > 0 && <span className="sr-only">, {moreKept} in your summary</span>}
                </span>
                <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <fieldset className="px-3 pb-3 sm:px-4 sm:pb-4">
                <legend className="sr-only">More questions I could ask</legend>
                <ul className="space-y-2.5">
                  {more.map((q) => (
                    <QuestionRow key={q.id} q={q} included={isIncluded(q)} onToggle={() => onToggle(q)} />
                  ))}
                </ul>
              </fieldset>
            </details>
          )}
        </div>
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Who can help?                                                        */
/* ------------------------------------------------------------------ */

const ROLE_ICONS: [RegExp, LucideIcon][] = [
  [/pharmac/i, Pill],
  [/financial/i, HandCoins],
  [/navigator/i, Compass],
  [/social worker/i, HeartHandshake],
  [/community/i, Users],
  [/scheduling/i, CalendarDays],
  [/insurance/i, ShieldCheck],
  [/interpreter|language/i, Languages],
  [/dietitian/i, Apple],
  [/physician|nurse/i, Stethoscope],
];

function roleIcon(role: string): LucideIcon {
  return ROLE_ICONS.find(([re]) => re.test(role))?.[1] ?? UserRound;
}

function PersonCard({ p }: { p: PersonnelSuggestion }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-surface p-4 ring-1 ring-line">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100">
        {createElement(roleIcon(p.role), { className: "h-5 w-5", "aria-hidden": true })}
      </span>
      <div className="min-w-0">
        <p className="font-bold leading-snug">{p.role}</p>
        <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">{roleDescription(p.role)}</p>
        <p className="mt-2 flex flex-wrap gap-1.5">
          <span className="sr-only">Related to what you shared: </span>
          {p.categories.map((c) => (
            <span key={c} className="rounded-lg bg-sunken px-2 py-0.5 text-xs font-semibold text-ink-soft">
              {c}
            </span>
          ))}
        </p>
      </div>
    </li>
  );
}

export function WhoCanHelp({
  personnel,
  issues,
}: {
  personnel: PersonnelSuggestion[];
  issues: { category: string; certainty: string }[];
}) {
  // Presentation only: every role mapping is kept; 2–3 are suggested first.
  const { first, more } = prioritizePeople(personnel, issues);
  return (
    <Section
      id="help"
      icon={<Users className="h-5 w-5" aria-hidden="true" />}
      title="People who may be able to help"
      intro="Not every clinic has every role. You can ask your care team who's right for you."
    >
      <h3 className="text-lg font-bold">People I might ask first</h3>
      <ul className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {first.map((p) => (
          <PersonCard key={p.role} p={p} />
        ))}
      </ul>
      {more.length > 0 && (
        <details className="group mt-3">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-xl px-1 font-semibold text-brand-700 hover:text-brand-900">
            <span className="group-open:hidden">See more people who may be able to help ({more.length}) →</span>
            <span className="hidden group-open:inline">Show fewer</span>
          </summary>
          <ul className="mt-2 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {more.map((p) => (
              <PersonCard key={p.role} p={p} />
            ))}
          </ul>
        </details>
      )}
    </Section>
  );
}
