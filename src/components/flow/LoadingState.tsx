"use client";

import { HeartHandshake } from "lucide-react";
import { useEffect, useState } from "react";

const MESSAGES = [
  "Looking at how your plan fits into your life…",
  "Matching each step to what you shared…",
  "Preparing questions to bring to your care team…",
  "Finding the kinds of people who may be able to help…",
];

export function LoadingState() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, MESSAGES.length - 1)), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center text-center animate-fade-up" aria-busy="true">
      <div className="relative grid h-24 w-24 place-items-center">
        <span className="absolute inset-0 rounded-full bg-brand-100 animate-breathe" />
        <span className="absolute inset-3 rounded-full bg-brand-200/70 animate-breathe [animation-delay:300ms]" />
        <HeartHandshake className="relative h-10 w-10 text-brand-700" aria-hidden="true" />
      </div>
      <h1 tabIndex={-1} className="mt-8 max-w-md text-2xl font-bold tracking-tight outline-none" aria-live="polite">
        {MESSAGES[i]}
      </h1>
      <p className="mt-3 max-w-sm text-ink-soft">
        This usually takes less than a minute. You&apos;ll get a guide to bring to your care team — not a new care plan.
      </p>
      <div className="mt-10 w-full max-w-md space-y-3" aria-hidden="true">
        {[0, 1, 2].map((n) => (
          <div key={n} className="h-16 rounded-2xl bg-surface ring-1 ring-line">
            <div className="h-full w-full animate-pulse rounded-2xl bg-gradient-to-r from-surface via-sunken to-surface" />
          </div>
        ))}
      </div>
    </section>
  );
}
