"use client";

import { Info } from "lucide-react";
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
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength: number;
  rows?: number;
  hint?: string;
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
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={rows}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="block w-full resize-y rounded-3xl border-0 bg-surface px-5 py-4 text-lg leading-relaxed text-ink shadow-card ring-1 ring-line-strong transition placeholder:text-ink-faint/80 focus:outline-none focus:ring-[3px] focus:ring-brand-500"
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
        It looks like this might include <strong>{phrase}</strong>. Please remove it if you can — we&apos;ll also try to
        remove it automatically before anything is sent.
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
