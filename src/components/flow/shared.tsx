"use client";

import { Info, Lightbulb, PencilLine, ShieldCheck } from "lucide-react";
import { useDeferredValue, type ReactNode } from "react";
import { detectIdentifyingInfo } from "@/lib/privacy";

export function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  rows = 6,
  hint,
  reminder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength: number;
  rows?: number;
  hint?: string;
  /** Privacy reminder shown right above the text box (and read with it by screen readers). */
  reminder?: { title: string; body?: string; compact?: boolean };
}) {
  const near = value.length > maxLength * 0.85;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.95rem] font-bold text-ink">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 mb-2 text-sm text-ink-faint">
          {hint}
        </p>
      )}
      {reminder && (
        <div
          id={`${id}-privacy`}
          className={`mb-2.5 flex gap-2.5 rounded-2xl bg-brand-50 text-brand-900 ring-1 ring-brand-100 ${
            reminder.compact ? "px-3.5 py-2.5 text-sm" : "px-4 py-3 text-[0.95rem]"
          }`}
        >
          <ShieldCheck className={`shrink-0 text-brand-600 ${reminder.compact ? "mt-px h-4 w-4" : "mt-0.5 h-5 w-5"}`} aria-hidden="true" />
          <p className="leading-relaxed">
            <span className="font-bold">{reminder.title}</span>
            {reminder.body && <span className="mt-0.5 block text-brand-900/80">{reminder.body}</span>}
          </p>
        </div>
      )}
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={rows}
        aria-describedby={[hint && `${id}-hint`, reminder && `${id}-privacy`].filter(Boolean).join(" ") || undefined}
        className="block w-full resize-y rounded-3xl border-0 bg-surface px-5 py-4 text-lg leading-relaxed text-ink shadow-card ring-1 ring-line-strong transition placeholder:italic placeholder:text-ink-faint/70 focus:outline-none focus:ring-[3px] focus:ring-brand-500"
      />
      {near && (
        <p className="mt-1.5 text-right text-sm text-ink-faint" aria-live="polite">
          {value.length} / {maxLength} characters
        </p>
      )}
    </div>
  );
}

export function IdentifyingInfoWarning({ text }: { text: string }) {
  const deferred = useDeferredValue(text);
  const findings = detectIdentifyingInfo(deferred);
  if (findings.length === 0) return null;
  const list = findings.map((f) => f.label);
  const phrase = list.length === 1 ? list[0] : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
  return (
    <p role="status" className="mt-3 flex gap-2 rounded-2xl bg-ask-bg p-4 text-[0.95rem] leading-relaxed text-ask-ink ring-1 ring-ask-line">
      <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <span>
        This might include <strong>{phrase}</strong>. Please remove it before you continue. (This check looks for a
        few common patterns only, so please also check for names and other details yourself.)
      </span>
    </p>
  );
}

/** Action bar that sticks to the bottom of the screen on phones. */
export function StickyActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-8 bg-gradient-to-t from-canvas via-canvas to-canvas/0 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6 sm:static sm:mx-0 sm:bg-none sm:px-0 sm:pb-0 sm:pt-0">
      <div className="flex items-center gap-3 sm:justify-end [&>*:last-child]:flex-1 sm:[&>*:last-child]:flex-none">{children}</div>
    </div>
  );
}

/**
 * Makes it unmistakable that the boxes hold a made-up example — and, once the
 * patient starts editing, that the text is now a mix of example and their own.
 */
export function ExampleBanner({ example }: { example: { title: string; edited: boolean } | null }) {
  if (!example) return null;
  if (example.edited) {
    return (
      <p role="status" className="mt-5 flex items-start gap-2 rounded-2xl bg-sunken p-4 text-[0.95rem] leading-relaxed text-ink-soft ring-1 ring-line">
        <PencilLine className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint" aria-hidden="true" />
        <span>
          <strong className="text-ink">You&apos;ve changed the {example.title.toLowerCase()} example.</strong> Parts of
          what&apos;s here may still be the made-up example. Replace anything that isn&apos;t yours, and leave out
          identifying information.
        </span>
      </p>
    );
  }
  return (
    <p role="status" className="mt-5 flex items-start gap-2 rounded-2xl bg-brand-50 p-4 text-[0.95rem] leading-relaxed text-brand-900 ring-1 ring-brand-100">
      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
      <span>
        <strong>Example loaded: {example.title}</strong>
        <span className="mt-0.5 block">
          This is made-up information to show how LivedCare works. You can explore it or replace it with your own
          de-identified information.
        </span>
      </span>
    </p>
  );
}
