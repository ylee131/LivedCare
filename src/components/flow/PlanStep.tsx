"use client";

import { ArrowRight, ChevronDown, Lightbulb } from "lucide-react";
import { useId, useState } from "react";
import { DEMO_CASES } from "@/lib/examples";
import { MAX_PLAN_CHARS } from "@/lib/schema";
import { Button } from "../ui/Button";
import { Progress } from "../ui/Progress";
import { IdentifyingInfoWarning, StickyActions, TextArea } from "./shared";

export const PLAN_INPUT_ID = "care-plan-input";

export function PlanStep({
  value,
  onChange,
  onContinue,
  onExample,
  loadedExample,
}: {
  value: string;
  onChange: (v: string) => void;
  onContinue: () => void;
  onExample: (id: string) => void;
  loadedExample: string | null;
}) {
  const [showExamples, setShowExamples] = useState(false);
  // Fixed id so the identifier check can return focus here and highlight what it found.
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

      {loadedExample && (
        <p className="mt-5 flex items-start gap-2 rounded-2xl bg-brand-50 p-4 text-[0.95rem] text-brand-900 ring-1 ring-brand-100" role="status">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
          <span>
            <strong>Example loaded: {loadedExample}.</strong> This is made-up information. You can edit it or continue.
          </span>
        </p>
      )}

      <div className="mt-6">
        <TextArea
          id={PLAN_INPUT_ID}
          label="Your care plan"
          value={value}
          onChange={onChange}
          maxLength={MAX_PLAN_CHARS}
          placeholder="Start my new medication once a day, check my blood pressure at home, reduce salt in my diet, and come back to the clinic in two weeks."
          rows={7}
          reminder={{
            title: "Please remove identifying information before pasting.",
            body: "Do not include names, dates of birth, addresses, phone numbers, emails, medical record numbers, or other details that could identify you.",
          }}
        />
        <IdentifyingInfoWarning text={value} />
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowExamples((s) => !s)}
          aria-expanded={showExamples}
          aria-controls={`${id}-examples`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 font-semibold text-brand-700 hover:bg-brand-50"
        >
          Try an example
          <ChevronDown className={`h-4 w-4 transition-transform ${showExamples ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        {showExamples && (
          <ul id={`${id}-examples`} className="mt-2 grid gap-2 sm:grid-cols-3">
            {DEMO_CASES.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => {
                    onExample(d.id);
                    setShowExamples(false);
                  }}
                  className="h-full w-full rounded-2xl bg-surface p-4 text-left ring-1 ring-line transition hover:ring-brand-300 hover:shadow-card"
                >
                  <span className="block font-bold">{d.title}</span>
                  <span className="mt-1 block text-sm leading-snug text-ink-soft">{d.description}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <StickyActions>
        <Button onClick={onContinue} disabled={!canContinue} >
          Continue
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Button>
      </StickyActions>
    </section>
  );
}
