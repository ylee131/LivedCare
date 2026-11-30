"use client";

import { ArrowLeft, Info, Sparkles } from "lucide-react";
import { useId } from "react";
import { CONFIDENCE_OPTIONS, LIFE_CHIPS, type ChipId } from "@/lib/categories";
import { DEMO_CASES } from "@/lib/examples";
import { MAX_CONTEXT_CHARS } from "@/lib/schema";
import { Button } from "../ui/Button";
import { ToggleChip } from "../ui/Chip";
import { Progress } from "../ui/Progress";
import type { FlowError, FlowInput } from "./CheckFlow";
import { IdentifyingInfoWarning, StickyActions, TextArea } from "./shared";

export const LIFE_INPUT_ID = "life-context-input";

export function LifeStep({
  input,
  onChange,
  onBack,
  onSubmit,
  error,
  onExample,
}: {
  input: FlowInput;
  onChange: (patch: Partial<FlowInput>) => void;
  onBack: () => void;
  onSubmit: () => void;
  error: FlowError | null;
  onExample: (id: string) => void;
}) {
  const id = useId();
  const toggle = (chip: ChipId) => {
    const has = input.selectedTopics.includes(chip);
    onChange({ selectedTopics: has ? input.selectedTopics.filter((c) => c !== chip) : [...input.selectedTopics, chip] });
  };

  return (
    <section aria-labelledby={`${id}-h`} className="animate-fade-up">
      <Progress step={2} label="Your life" />
      <h1 id={`${id}-h`} tabIndex={-1} className="text-3xl font-extrabold tracking-tight outline-none sm:text-4xl">
        What could make this plan difficult?
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-soft">
        Everyone&apos;s life is different. Tell us about anything that may make part of your plan hard to carry out.
      </p>

      {error && (
        <div role="alert" className="mt-6 rounded-3xl bg-ask-bg p-5 text-ask-ink ring-1 ring-ask-line">
          <p className="flex gap-2 font-semibold">
            <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {error.message}
          </p>
          {error.code === "not_configured" && (
            <div className="mt-4 flex flex-wrap gap-2">
              {DEMO_CASES.map((d) => (
                <Button key={d.id} variant="secondary" size="sm" onClick={() => onExample(d.id)}>
                  Example: {d.title}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-6">
        <TextArea
          id={LIFE_INPUT_ID}
          label="In your own words (optional)"
          value={input.lifeContext}
          onChange={(lifeContext) => onChange({ lifeContext })}
          maxLength={MAX_CONTEXT_CHARS}
          placeholder="I work two hourly jobs and have trouble taking weekdays off. I don't have a car, and I'm worried about how much the medication will cost."
          rows={5}
          reminder={{ title: "Describe your situation without names, addresses, or contact details.", compact: true }}
        />
        <IdentifyingInfoWarning text={input.lifeContext} />
      </div>

      <fieldset className="mt-8">
        <legend className="text-[0.95rem] font-bold">Anything you&apos;d like to think about? (optional)</legend>
        <p className="mt-1 text-sm leading-relaxed text-ink-faint">
          Choosing a topic means “I want to think about this” — not that it&apos;s definitely a problem.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {LIFE_CHIPS.map((c) => (
            <ToggleChip key={c.id} label={c.label} selected={input.selectedTopics.includes(c.id)} onToggle={() => toggle(c.id)} />
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-10">
        <legend className="text-[0.95rem] font-bold">How confident do you feel about carrying out this care plan?</legend>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {CONFIDENCE_OPTIONS.map((o) => {
            const checked = input.confidence === o.id;
            return (
              <label
                key={o.id}
                className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 font-semibold ring-1 transition has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-500 ${
                  checked ? "bg-brand-50 text-brand-900 ring-brand-500" : "bg-surface ring-line-strong hover:ring-brand-300"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-confidence`}
                  value={o.id}
                  checked={checked}
                  onChange={() => onChange({ confidence: o.id })}
                  className="h-5 w-5 accent-brand-700"
                />
                {o.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <StickyActions>
        <Button variant="quiet" onClick={onBack} className="sm:mr-auto">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Back
        </Button>
        <Button onClick={onSubmit} className="whitespace-nowrap !px-5">
          <Sparkles className="hidden h-5 w-5 min-[400px]:block" aria-hidden="true" />
          Prepare my Care Plan Check
        </Button>
      </StickyActions>
    </section>
  );
}
