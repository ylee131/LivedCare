"use client";

import { ArrowRight } from "lucide-react";
import { useId } from "react";
import { PATIENT_EXAMPLES } from "@/lib/patient-examples";
import { MAX_PLAN_CHARS } from "@/lib/schema";
import { Button } from "../ui/Button";
import { Progress } from "../ui/Progress";
import type { ExampleState } from "./CheckFlow";
import { ExampleBanner, IdentifyingInfoWarning, StickyActions, TextArea } from "./shared";

export const PLAN_INPUT_ID = "care-plan-input";

export function PlanStep({
  value,
  onChange,
  onContinue,
  onExample,
  example,
}: {
  value: string;
  onChange: (v: string) => void;
  onContinue: () => void;
  onExample: (id: string) => void;
  example: ExampleState | null;
}) {
  // Fixed input id so the identifier check can return focus here and highlight what it found.
  const id = useId();
  const canContinue = value.trim().length >= 10;

  return (
    <section aria-labelledby={`${id}-h`} className="animate-fade-up">
      <Progress step={1} label="Your care plan" />
      <h1 id={`${id}-h`} tabIndex={-1} className="text-3xl font-extrabold tracking-tight outline-none sm:text-4xl">
        What did your care team recommend?
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-soft">
        Paste your instructions or describe them in your own words. You don&apos;t need medical language. LivedCare
        won&apos;t change your plan — it helps you prepare to talk about it.
      </p>

      <ExampleBanner example={example} />

      <div className="mt-6">
        <TextArea
          id={PLAN_INPUT_ID}
          label="Your care plan"
          hint="Paste or describe your actual care plan below."
          value={value}
          onChange={onChange}
          maxLength={MAX_PLAN_CHARS}
          placeholder="Example: “Take my new medication every morning and come back to the clinic in two weeks.”"
          rows={7}
          reminder={{
            title: "Please remove identifying information before pasting.",
            body: "Do not include names, dates of birth, addresses, phone numbers, emails, medical record numbers, or other details that could identify you.",
          }}
        />
        <IdentifyingInfoWarning text={value} />
      </div>

      <section aria-labelledby={`${id}-examples-h`} className="mt-8">
        <h2 id={`${id}-examples-h`} className="text-lg font-bold">
          Not sure what to enter?
        </h2>
        <p className="mt-1 text-[0.95rem] text-ink-soft">Explore a made-up example to see how LivedCare works.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {PATIENT_EXAMPLES.map((d) => {
            const active = example?.title === d.title && !example.edited;
            return (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => onExample(d.id)}
                  aria-pressed={active}
                  className={`h-full w-full rounded-2xl p-4 text-left ring-1 transition hover:shadow-card ${
                    active ? "bg-brand-50 ring-brand-300" : "bg-surface ring-line hover:ring-brand-300"
                  }`}
                >
                  <span className="block font-bold">{d.title}</span>
                  <span className="mt-1 block text-sm leading-snug text-ink-soft">{d.subtitle}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <StickyActions>
        <Button onClick={onContinue} disabled={!canContinue}>
          Continue
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Button>
      </StickyActions>
    </section>
  );
}
