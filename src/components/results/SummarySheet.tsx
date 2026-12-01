"use client";

import { Check, Copy, FileDown, Printer, RotateCcw } from "lucide-react";
import { useId, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import type { PathwayCard } from "@/lib/resources/catalog";
import { FALLBACK_NYC311 } from "@/lib/resources/fallback";
import type { FallbackInfo, Resource } from "@/lib/resources/types";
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
  pathways = [],
  fallback = null,
  showResources = true,
  onStartOver,
}: {
  result: AnalysisResult;
  questions: ListedQuestion[];
  note: string;
  onNote: (v: string) => void;
  resources: Resource[];
  /** The cards shown on the first screen of "Where to get help". */
  pathways?: PathwayCard[];
  fallback?: FallbackInfo | null;
  /** Hidden when nothing the patient shared calls for community resources. */
  showResources?: boolean;
  onStartOver: () => void;
  input: FlowInput;
}) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Keep what the patient SAID apart from what LivedCare inferred.
  const stated = result.issues.filter((i) => i.certainty === "PATIENT_STATED");
  const mentioned = result.issues.filter((i) => i.certainty !== "PATIENT_STATED" && i.evidenceSource === "patient_text");
  const unsure = result.issues.filter((i) => i.certainty !== "PATIENT_STATED" && i.evidenceSource !== "patient_text");

  async function copy() {
    const lines = [
      "Questions to discuss with my care team",
      "(LivedCare discussion guide — not medical advice)",
      "",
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
      className="mt-16 scroll-mt-24 rounded-4xl lg:scroll-mt-8 bg-surface p-5 shadow-lift ring-1 ring-line sm:p-8 print:mt-0 print:rounded-none print:p-0 print:shadow-none print:ring-0"
    >
      <div className="mb-6 rounded-3xl bg-brand-50 p-5 ring-1 ring-brand-100 print:hidden">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Bring this to your next conversation</h2>
        <p className="mt-1.5 text-[1.05rem] leading-relaxed text-brand-900/85">
          Use this summary to show your care team what may be difficult and what you want to ask about.
        </p>
      </div>

      <div className="flex items-start justify-between gap-3 border-b border-line pb-5">
        <div>
          <p className="inline-flex rounded-lg bg-ask-bg px-2.5 py-1 text-sm font-bold text-ask-ink ring-1 ring-ask-line print:bg-transparent print:px-0 print:ring-0">
            Discussion guide — not medical advice
          </p>
          <h2 id={`${id}-title`} className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            My Care Plan Questions
          </h2>
          <p className="mt-1 text-[0.95rem] text-ink-soft">To discuss with my healthcare team.</p>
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

      <SheetBlock title="Things I said may be difficult">
        {stated.length === 0 ? (
          <p className="text-ink-soft">None listed.</p>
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
        {mentioned.length > 0 && (
          <div className="mt-4">
            <p className="font-semibold">Things I mentioned that may be worth discussing</p>
            <ul className="mt-1 space-y-1.5">
              {mentioned.map((i) => (
                <li key={i.id} className="leading-relaxed">
                  <span className="font-semibold">{CATEGORIES[i.category].label}:</span> “{i.evidence}”
                </li>
              ))}
            </ul>
          </div>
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
          <p className="text-ink-soft">None right now.</p>
        ) : (
          <ul className="space-y-2" data-summary-questions>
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

      {(showResources || resources.length > 0 || pathways.length > 0) && (
      <SheetBlock title="Resources I may want to explore">
        {pathways.length > 0 && (
          <ul className="space-y-1.5" data-summary-pathways>
            {[...new Map(pathways.map((p) => [p.name, p])).values()].map((p) => (
              <li key={p.id} data-pathway={p.id}>
                <span className="font-semibold">
                  {p.condition ? `${p.condition}: ` : ""}
                  {p.name}
                </span>
                <span className="text-ink-soft">
                  {" "}
                  ({p.goal.toLowerCase()}) — {shortUrl(p.url)}
                </span>
              </li>
            ))}
            {resources.map((r) => (
              <li key={r.id}>
                <span className="font-semibold">{r.name}</span>
                <span className="text-ink-soft"> — {shortUrl(r.url)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className={`text-ink-soft ${pathways.length > 0 ? "mt-2" : ""}`}>
          {(fallback ?? FALLBACK_NYC311).title} {(fallback ?? FALLBACK_NYC311).heading}:{" "}
          {shortUrl((fallback ?? FALLBACK_NYC311).url)}
        </p>
        {pathways.length > 0 && (
          <p className="mt-1 text-sm text-ink-faint">Potentially relevant — eligibility not checked. Each provider decides.</p>
        )}
      </SheetBlock>
      )}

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

      <div className="mt-6 rounded-2xl bg-sunken/70 px-4 py-3 ring-1 ring-line print:bg-transparent print:px-0 print:ring-0">
        <p className="font-bold leading-relaxed">
          Do not change your treatment based on this summary. Discuss concerns with your healthcare team.
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink-faint">
          Made with LivedCare, a prototype that helps patients prepare for conversations with their care team. It does
          not provide medical advice.
        </p>
      </div>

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
          To save as a PDF, choose “Save as PDF” as the printer. A printed or saved copy is yours to keep private.
          Starting over clears this page.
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

function shortUrl(url: string): string {
  return url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");
}
