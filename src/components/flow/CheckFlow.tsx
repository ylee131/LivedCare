"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChipId, ConfidenceId } from "@/lib/categories";
import { findPatientExample } from "@/lib/patient-examples";
import { detectIdentifyingInfo, firstIdentifierMatch, type PiiFinding } from "@/lib/privacy";
import type { AnalysisResult } from "@/lib/schema";
import { Results } from "../results/Results";
import { IdentifierCheck } from "./IdentifierCheck";
import { IntroCheckpoint } from "./IntroCheckpoint";
import { LIFE_INPUT_ID, LifeStep } from "./LifeStep";
import { LoadingState } from "./LoadingState";
import { PLAN_INPUT_ID, PlanStep } from "./PlanStep";

export type Phase = "intro" | "plan" | "life" | "loading" | "results";

export interface FlowInput {
  carePlan: string;
  lifeContext: string;
  selectedTopics: ChipId[];
  confidence: ConfidenceId | null;
}

const EMPTY: FlowInput = { carePlan: "", lifeContext: "", selectedTopics: [], confidence: null };

export interface ExampleState {
  title: string;
  /** True once the patient has changed any of the example's inputs. */
  edited: boolean;
}

export interface FlowError {
  message: string;
  code?: string;
}

/**
 * Remembers ONLY that the "Before you continue" screen was seen, for this
 * browser tab (sessionStorage). No patient text is ever written to storage.
 */
const INTRO_KEY = "livedcare:intro-seen";
function introSeen(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}
function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* storage unavailable: the intro will simply show again next time */
  }
}

type Field = "plan" | "life";
const FIELD_INPUT: Record<Field, string> = { plan: PLAN_INPUT_ID, life: LIFE_INPUT_ID };

interface PendingCheck {
  findings: PiiFinding[];
  field: Field;
  proceed: () => void;
}

/**
 * The patient journey. What the patient types lives only in this component's
 * memory (React state) until they ask for their Care Plan Check; refreshing or
 * starting over clears it.
 */
export function CheckFlow() {
  const params = useSearchParams();
  const router = useRouter();
  const exampleParam = params.get("example");
  const [phase, setPhase] = useState<Phase | null>(null);
  const [input, setInput] = useState<FlowInput>(EMPTY);
  const [exampleId, setExampleId] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<FlowError | null>(null);
  const [check, setCheck] = useState<PendingCheck | null>(null);
  const [focusField, setFocusField] = useState<{ field: Field; n: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  /** The ?example= value the current state was built from (undefined = not yet initialised). */
  const appliedParam = useRef<string | null | undefined>(undefined);

  const applyExample = useCallback((id: string) => {
    const ex = findPatientExample(id);
    if (!ex) return false;
    setInput({
      carePlan: ex.carePlan,
      lifeContext: ex.lifeContext,
      selectedTopics: ex.selectedTopics as ChipId[],
      confidence: ex.confidence as ConfidenceId,
    });
    setExampleId(ex.id);
    setError(null);
    return true;
  }, []);

  /** Picking an example card: load it AND put its id in the URL, so the two can't disagree. */
  const loadExample = useCallback(
    (id: string) => {
      if (!applyExample(id)) return;
      appliedParam.current = id;
      setResult(null);
      setPhase("plan");
      router.replace(`/check?example=${encodeURIComponent(id)}`, { scroll: false });
    },
    [applyExample, router],
  );

  // Keep state in step with ?example=. This runs on first render AND whenever the
  // parameter changes — including when Next.js restores this page from its
  // navigation cache with its old state (e.g. Home → "Try an example"), which
  // previously left an earlier example loaded under a different URL.
  useEffect(() => {
    // The statically prerendered shell may hydrate before search params are available.
    const fromUrl = exampleParam ?? new URLSearchParams(window.location.search).get("example");
    const firstRun = appliedParam.current === undefined;
    if (!firstRun && fromUrl === appliedParam.current) return;
    appliedParam.current = fromUrl;
    if (fromUrl && findPatientExample(fromUrl)) {
      abortRef.current?.abort();
      // Depends on the URL and browser storage, which aren't available during prerender.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      applyExample(fromUrl);
      setResult(null);
      setCheck(null);
      setPhase(introSeen() ? "plan" : "intro");
    } else if (firstRun) {
      setPhase(introSeen() ? "plan" : "intro");
    }
  }, [exampleParam, applyExample]);

  // Move focus and scroll to the top of each new screen (keyboard + screen reader friendly).
  const headingRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!phase) return;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    headingRef.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [phase]);

  // After "Go back and edit": focus the text box and highlight the first match.
  useEffect(() => {
    if (!focusField) return;
    const el = document.getElementById(FIELD_INPUT[focusField.field]) as HTMLTextAreaElement | null;
    if (!el) return;
    el.focus({ preventScroll: true });
    const m = firstIdentifierMatch(el.value);
    if (m) el.setSelectionRange(m.start, m.end);
    el.scrollIntoView({ block: "center" });
  }, [focusField, phase]);

  const update = (patch: Partial<FlowInput>) => setInput((prev) => ({ ...prev, ...patch }));

  // Which example (if any) is loaded, and whether the patient has started replacing it.
  const ex = findPatientExample(exampleId);
  const exampleState: ExampleState | null = ex
    ? {
        title: ex.title,
        edited:
          input.carePlan.trim() !== ex.carePlan ||
          input.lifeContext.trim() !== ex.lifeContext ||
          input.confidence !== ex.confidence,
      }
    : null;

  /**
   * Browser-side identifier check BEFORE anything leaves the page.
   * If something looks identifying, pause and let the patient decide.
   * (Server-side redaction still runs afterwards as a second layer.)
   */
  function checkThen(fields: Field[], proceed: () => void) {
    const text = { plan: input.carePlan, life: input.lifeContext };
    const hits = fields.map((f) => ({ field: f, findings: detectIdentifyingInfo(text[f]) })).filter((h) => h.findings.length);
    if (hits.length === 0) return proceed();
    const findings = [...new Map(hits.flatMap((h) => h.findings).map((f) => [f.kind, f])).values()];
    setCheck({ findings, field: hits[0].field, proceed });
  }

  function editAfterCheck() {
    if (!check) return;
    const field = check.field;
    setCheck(null);
    if (field === "plan" && phase !== "plan") setPhase("plan");
    setFocusField((prev) => ({ field, n: (prev?.n ?? 0) + 1 }));
  }

  function proceedAfterCheck() {
    const next = check?.proceed;
    setCheck(null);
    next?.();
  }

  async function submit() {
    setError(null);
    setPhase("loading");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const startedAt = Date.now();
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      // Keep the calm loading screen up briefly so the page doesn't flash.
      const wait = Math.max(0, 900 - (Date.now() - startedAt));
      await new Promise((r) => setTimeout(r, wait));
      if (!res.ok || !data) {
        setError({ message: data?.error ?? "Something went wrong. Please try again.", code: data?.code });
        setPhase("life");
        return;
      }
      setResult(data as AnalysisResult);
      setPhase("results");
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError({ message: "We couldn't connect. Please check your internet connection and try again." });
      setPhase("life");
    }
  }

  function startOver() {
    abortRef.current?.abort();
    setInput(EMPTY);
    setResult(null);
    setError(null);
    setExampleId(null);
    setPhase("plan");
    appliedParam.current = null;
    router.replace("/check", { scroll: false });
  }

  return (
    <div
      ref={headingRef}
      className={`mx-auto w-full px-5 pb-16 pt-2 sm:px-8 sm:pt-6 print:max-w-none print:p-0 ${
        phase === "results" ? "max-w-3xl lg:max-w-5xl" : "max-w-3xl"
      }`}
    >
      {phase === null && <div className="min-h-[60vh]" aria-busy="true" />}
      {phase === "intro" && (
        <IntroCheckpoint
          onContinue={() => {
            markIntroSeen();
            setPhase("plan");
          }}
        />
      )}
      {phase === "plan" && (
        <PlanStep
          value={input.carePlan}
          onChange={(carePlan) => update({ carePlan })}
          onContinue={() => checkThen(["plan"], () => setPhase("life"))}
          onExample={loadExample}
          example={exampleState}
        />
      )}
      {phase === "life" && (
        <LifeStep
          input={input}
          onChange={update}
          onBack={() => setPhase("plan")}
          onSubmit={() => checkThen(["plan", "life"], submit)}
          error={error}
          example={exampleState}
        />
      )}
      {phase === "loading" && <LoadingState />}
      {phase === "results" && result && (
        <Results
          result={result}
          input={input}
          onStartOver={startOver}
          exampleTitle={exampleState && !exampleState.edited ? exampleState.title : null}
        />
      )}
      {check && <IdentifierCheck findings={check.findings} onEdit={editAfterCheck} onProceed={proceedAfterCheck} />}
    </div>
  );
}
