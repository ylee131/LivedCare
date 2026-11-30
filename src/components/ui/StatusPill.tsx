import type { StepStatus, Certainty } from "@/lib/schema";

export const STATUS_META: Record<StepStatus, { label: string; short: string; bg: string; ink: string; dot: string; line: string }> = {
  workable: { label: "Looks workable", short: "Workable", bg: "bg-ok-bg", ink: "text-ok-ink", dot: "bg-ok-dot", line: "ring-ok-line" },
  discuss: { label: "Worth discussing", short: "Discuss", bg: "bg-discuss-bg", ink: "text-discuss-ink", dot: "bg-discuss-dot", line: "ring-discuss-line" },
  more_info: { label: "Need more information", short: "More info", bg: "bg-ask-bg", ink: "text-ask-ink", dot: "bg-ask-dot", line: "ring-ask-line" },
};

export function StatusPill({ status, className = "" }: { status: StepStatus; className?: string }) {
  const m = STATUS_META[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1 ${m.bg} ${m.ink} ${m.line} ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${m.dot}`} aria-hidden="true" />
      {m.label}
    </span>
  );
}

export const CERTAINTY_META: Record<Certainty, { label: string; evidenceLabel: string; help: string }> = {
  PATIENT_STATED: {
    label: "You told us",
    evidenceLabel: "You said",
    help: "Your own words described this as hard.",
  },
  POSSIBLE: {
    label: "Worth asking about",
    evidenceLabel: "You mentioned",
    help: "You mentioned something that may be relevant. You didn't say it's a problem, so it may be worth asking about.",
  },
  NEEDS_CLARIFICATION: {
    label: "Not sure yet",
    evidenceLabel: "Based on",
    help: "We don't have enough information to know. It may be worth clarifying.",
  },
};

export function CertaintyTag({ certainty }: { certainty: Certainty }) {
  const styles: Record<Certainty, string> = {
    PATIENT_STATED: "bg-discuss-bg text-discuss-ink",
    POSSIBLE: "bg-sunken text-ink-soft",
    NEEDS_CLARIFICATION: "bg-ask-bg text-ask-ink",
  };
  return (
    <span className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${styles[certainty]}`}>
      {CERTAINTY_META[certainty].label}
    </span>
  );
}
