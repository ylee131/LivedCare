"use client";

import {
  Apple,
  CalendarDays,
  Check,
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
import type { ReactNode } from "react";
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
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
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
/* What should I ask?                                                   */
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
  const kept = questions.filter((q) => !excluded.has(q.id)).length;
  return (
    <Section
      id="ask"
      icon={<MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />}
      title="Questions to ask"
      intro={questions.length ? `${kept} ready for your summary. Tap one to leave it out.` : undefined}
    >
      {questions.length === 0 ? (
        <div className="rounded-3xl bg-surface p-6 text-center ring-1 ring-line">
          <p className="text-lg font-semibold">No questions needed right now.</p>
          <p className="mx-auto mt-1 max-w-md leading-relaxed text-ink-soft">
            {noBarriers
              ? "You can still add a note for your care team in your summary below."
              : "Pick ideas above to add questions, or add a note in your summary below."}
          </p>
        </div>
      ) : (
        <fieldset>
          <legend className="sr-only">Questions I want to ask</legend>
          <ul className="space-y-2.5">
            {questions.map((q) => {
              const checked = !excluded.has(q.id);
              return (
                <li key={q.id} className="animate-fade-up">
                  <label
                    className={`flex min-h-14 cursor-pointer items-start gap-3.5 rounded-2xl p-4 transition has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-500 ${
                      checked
                        ? "border-2 border-transparent bg-surface shadow-card ring-1 ring-line"
                        : "border-2 border-dashed border-line-strong bg-transparent"
                    }`}
                  >
                    <input type="checkbox" checked={checked} onChange={() => onToggle(q.id)} className="peer sr-only" />
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg transition ${
                        checked ? "bg-brand-700 text-white" : "bg-surface ring-2 ring-line-strong"
                      }`}
                      aria-hidden="true"
                    >
                      {checked && <Check className="h-4 w-4" strokeWidth={3.5} />}
                    </span>
                    <span className={`flex-1 text-[1.05rem] leading-snug ${checked ? "font-semibold text-ink" : "text-ink-faint line-through"}`}>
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
            })}
          </ul>
        </fieldset>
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

export function WhoCanHelp({ personnel }: { personnel: PersonnelSuggestion[] }) {
  return (
    <Section
      id="help"
      icon={<Users className="h-5 w-5" aria-hidden="true" />}
      title="People who may be able to help"
      intro="Not every clinic has every role. You can ask your care team who's right for you."
    >
      <ul className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
        {personnel.map((p) => {
          const Icon = roleIcon(p.role);
          return (
            <li key={p.role} className="flex items-start gap-3 rounded-2xl bg-surface p-4 ring-1 ring-line">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-bold leading-snug">{p.role}</p>
                <p className="mt-0.5 text-sm leading-snug text-ink-soft">{p.categories.join(" · ")}</p>
                <p className="sr-only">{p.reasons[0]}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
