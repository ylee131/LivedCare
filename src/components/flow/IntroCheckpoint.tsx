"use client";

import { ArrowLeft, ArrowRight, Cpu, HeartHandshake, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useId } from "react";
import { Button, ButtonLink } from "../ui/Button";

const POINTS = [
  {
    icon: ShieldCheck,
    title: "Keep it de-identified",
    body: "Use synthetic or de-identified information only. Leave out names, dates of birth, addresses, phone numbers, emails, medical record numbers, and other identifying details.",
  },
  {
    icon: HeartHandshake,
    title: "Use LivedCare to prepare — not replace care",
    body: "LivedCare helps organize concerns and questions for your healthcare team. It does not provide medical advice or change your treatment.",
  },
  {
    icon: Cpu,
    title: "Your information is processed by AI",
    body: "The information you enter is sent to Anthropic's API to generate your Care Plan Check. LivedCare does not create an account or intentionally persist your submission in its own database.",
  },
];

/**
 * A short, friendly orientation shown once per browser tab before Step 1.
 * Deliberately NOT framed as legal or HIPAA consent, and it does not create a
 * medical relationship — it simply explains how to use the prototype safely.
 */
export function IntroCheckpoint({ onContinue }: { onContinue: () => void }) {
  const id = useId();
  return (
    <section aria-labelledby={`${id}-h`} className="animate-fade-up">
      <p className="text-sm font-bold text-brand-700">Before we start</p>
      <h1 id={`${id}-h`} tabIndex={-1} className="mt-1 text-3xl font-extrabold tracking-tight outline-none sm:text-4xl">
        Before you continue
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-soft">
        LivedCare is a prototype. Here&apos;s how to use it safely.
      </p>

      <ul className="mt-7 space-y-3">
        {POINTS.map((p) => (
          <li key={p.title} className="flex gap-4 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              <p.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-bold leading-snug">{p.title}</h2>
              <p className="mt-1 leading-relaxed text-ink-soft">{p.body}</p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-5 text-[0.95rem]">
        <Link href="/privacy" className="font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-900">
          Learn how your information is handled →
        </Link>
      </p>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <ButtonLink href="/" variant="quiet">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Go back
        </ButtonLink>
        <Button onClick={onContinue}>
          I understand — continue
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
