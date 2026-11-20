"use client";

import { Check, Copy, FileDown, Printer, RotateCcw } from "lucide-react";
import { useId, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import type { Resource } from "@/lib/resources/types";
import type { AnalysisResult } from "@/lib/schema";
import type { FlowInput } from "../flow/CheckFlow";
import { Button } from "../ui/Button";
import { LogoMark } from "../ui/Logo";
import type { ListedQuestion } from "./Results";

export function SummarySheet({
  result,
  questions,
  note,
  onNote,
  resources,
  onStartOver,
}: {
  result: AnalysisResult;
  questions: ListedQuestion[];
  note: string;
  onNote: (v: string) => void;
  resources: Resource[];
  onStartOver: () => void;
  input: FlowInput;
}) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const stated = result.issues.filter((i) => i.certainty === "PATIENT_STATED");
  const unsure = result.issues.filter((i) => i.certainty !== "PATIENT_STATED");

  async function copy() {
    const lines = [
      "Questions I want to ask my care team:",
      ...questions.map((q) => `☐ ${q.text}`),
      ...(note.trim() ? ["", "Something else I want my care team to know:", note.trim()] : []),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      id="summary"
      aria-labelledby={`${id}-title`}
      className="mt-16 scroll-mt-6 rounded-4xl bg-surface p-5 shadow-lift ring-1 ring-line sm:p-8 print:mt-0 print:rounded-none print:p-0 print:shadow-none print:ring-0"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line pb-5">
        <div>
          <p className="text-sm font-bold text-brand-700 print:text-ink-soft">Bring this to your next visit</p>
          <h2 id={`${id}-title`} className="mt-0.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            My Care Plan Questions
          </h2>
        </div>
        <LogoMark className="h-10 w-10 shrink-0" />
      </div>

      <SheetBlock title="My care plan">
        <ol className="list-decimal space-y-1 pl-5">
          {result.steps.map((s) => (
            <li key={s.id} className="leading-relaxed">
              {s.action}
              {s.isAmbiguous && <span className="text-ink-faint"> (worth clarifying)</span>}
            </li>
          ))}
        </ol>
      </SheetBlock>

      <SheetBlock title="Things that may be difficult">
        {stated.length === 0 ? (
          <p className="text-ink-soft">Nothing right now.</p>
        ) : (
          <ul className="space-y-2">
            {stated.map((i) => (
              <li key={i.id} className="leading-relaxed">
                <span className="font-semibold">{CATEGORIES[i.category].label}:</span>{" "}
                {i.evidence ? `“${i.evidence}”` : i.title}
              </li>
            ))}
          </ul>
        )}
        {unsure.length > 0 && (
          <div className="mt-4">
            <p className="font-semibold">Things I&apos;m not sure about yet</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
              {unsure.map((i) => (
                <li key={i.id}>{i.title}</li>
              ))}
            </ul>
          </div>
        )}
      </SheetBlock>

      <SheetBlock title="Questions I want to ask">
        {questions.length === 0 ? (
          <p className="text-ink-soft">No questions selected.</p>
        ) : (
          <ul className="space-y-2">
            {questions.map((q) => (
              <li key={q.id} className="flex gap-3 leading-snug">
                <span className="mt-0.5 h-5 w-5 shrink-0 rounded-md border-2 border-line-strong" aria-hidden="true" />
                {q.text}
              </li>
            ))}
          </ul>
        )}
      </SheetBlock>

      {result.personnel.length > 0 && (
        <SheetBlock title="People who may be able to help">
          <ul className="grid gap-1 sm:grid-cols-2 print:grid-cols-2">
            {result.personnel.map((p) => (
              <li key={p.role}>
                <span className="font-semibold">{p.role}</span>
                <span className="text-ink-soft"> — {p.categories.join(", ")}</span>
              </li>
            ))}
          </ul>
        </SheetBlock>
      )}

      <SheetBlock title="Resources I may want to explore">
        {resources.length === 0 ? (
          <p className="text-ink-soft">
            Not sure where to start? 211 can connect New Yorkers with community and social services (211.org).
          </p>
        ) : (
          <ul className="space-y-1.5">
            {resources.map((r) => (
              <li key={r.id}>
                <span className="font-semibold">{r.name}</span>
                <span className="text-ink-soft"> — {r.url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>
                {r.verification === "sample_unverified" && <span className="text-ink-faint"> (sample listing — confirm details)</span>}
              </li>
            ))}
          </ul>
        )}
      </SheetBlock>

      <SheetBlock title="Something else I want my care team to know">
        <label htmlFor={`${id}-note`} className="sr-only">
          Something else I want my care team to know
        </label>
        <textarea
          id={`${id}-note`}
          value={note}
          onChange={(e) => onNote(e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="Write anything you'd like to mention…"
          className="block w-full resize-y rounded-2xl border-0 bg-canvas px-4 py-3 text-[1.05rem] leading-relaxed ring-1 ring-line-strong focus:outline-none focus:ring-[3px] focus:ring-brand-500 print:hidden"
        />
        <div className="hidden print:block">
          {note.trim() ? (
            <p className="whitespace-pre-wrap">{note}</p>
          ) : (
            <div className="space-y-6 pt-4">
              {[0, 1, 2].map((n) => (
                <div key={n} className="border-b border-line-strong" />
              ))}
            </div>
          )}
        </div>
      </SheetBlock>

      <p className="mt-6 text-sm leading-relaxed text-ink-faint">
        Made with CareBridge. This is not medical advice and does not change your treatment. Talk with your care team
        before making any changes.
      </p>

      <div className="mt-6 grid gap-2 border-t border-line pt-6 sm:grid-cols-2 print:hidden">
        <Button onClick={() => window.print()}>
          <Printer className="h-5 w-5" aria-hidden="true" />
          Print
        </Button>
        <Button variant="secondary" onClick={copy}>
          {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
          {copied ? "Copied!" : "Copy questions"}
        </Button>
        <Button variant="secondary" onClick={() => window.print()} aria-describedby={`${id}-pdf-hint`}>
          <FileDown className="h-5 w-5" aria-hidden="true" />
          Save as PDF
        </Button>
        {confirmReset ? (
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={onStartOver}>
              Yes, start over
            </Button>
            <Button variant="quiet" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="quiet" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            Start over
          </Button>
        )}
        <p id={`${id}-pdf-hint`} className="text-sm text-ink-faint sm:col-span-2">
          To save as a PDF, choose “Save as PDF” as the printer. Starting over clears everything — nothing is saved.
        </p>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Questions copied to clipboard" : ""}
      </span>
    </section>
  );
}

function SheetBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line py-5 last:border-0 print:break-inside-avoid">
      <h3 className="mb-2.5 text-sm font-bold uppercase tracking-wide text-ink-faint">{title}</h3>
      <div className="text-[1.02rem]">{children}</div>
    </div>
  );
}
