"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChipId, ConfidenceId } from "@/lib/categories";
import { DEMO_CASES } from "@/lib/examples";
import type { AnalysisResult } from "@/lib/schema";
import { Results } from "../results/Results";
import { LifeStep } from "./LifeStep";
import { LoadingState } from "./LoadingState";
import { PlanStep } from "./PlanStep";

export type Phase = "plan" | "life" | "loading" | "results";

export interface FlowInput {
  carePlan: string;
  lifeContext: string;
  selectedTopics: ChipId[];
  confidence: ConfidenceId | null;
}

const EMPTY: FlowInput = { carePlan: "", lifeContext: "", selectedTopics: [], confidence: null };

export interface FlowError {
  message: string;
  code?: string;
}

/**
 * The whole patient journey lives in browser memory only.
 * Nothing is written to storage; refreshing the page clears it.
 */
export function CheckFlow() {
  const params = useSearchParams();
  const [phase, setPhase] = useState<Phase>("plan");
  const [input, setInput] = useState<FlowInput>(EMPTY);
  const [loadedExample, setLoadedExample] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<FlowError | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const appliedParam = useRef(false);

  const loadExample = useCallback((id: string) => {
    const demo = DEMO_CASES.find((d) => d.id === id);
    if (!demo) return;
    setInput({
      carePlan: demo.input.carePlan,
      lifeContext: demo.input.lifeContext,
      selectedTopics: demo.input.selectedTopics as ChipId[],
      confidence: demo.input.confidence as ConfidenceId | null,
    });
    setLoadedExample(demo.title);
    setError(null);
    setPhase("plan");
  }, []);

  useEffect(() => {
    if (appliedParam.current) return;
    // The statically prerendered shell may hydrate before search params are available.
    const ex = params.get("example") ?? new URLSearchParams(window.location.search).get("example");
    if (!ex) return;
    appliedParam.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time prefill from the URL
    loadExample(ex);
  }, [params, loadExample]);

  // Move focus and scroll to the top of each new screen (keyboard + screen reader friendly).
  const headingRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    headingRef.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [phase]);

  const update = (patch: Partial<FlowInput>) => setInput((prev) => ({ ...prev, ...patch }));

  async function submit() {
    setError(null);
    setPhase("loading");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const started = Date.now();
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      // Keep the calm loading screen up briefly so the page doesn't flash.
      const wait = Math.max(0, 900 - (Date.now() - started));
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
    setLoadedExample(null);
    setPhase("plan");
  }

  return (
    <div ref={headingRef} className="mx-auto w-full max-w-3xl px-5 pb-16 pt-2 sm:px-8 sm:pt-6 print:max-w-none print:p-0">
      {phase === "plan" && (
        <PlanStep
          value={input.carePlan}
          onChange={(carePlan) => update({ carePlan })}
          onContinue={() => setPhase("life")}
          onExample={loadExample}
          loadedExample={loadedExample}
        />
      )}
      {phase === "life" && (
        <LifeStep
          input={input}
          onChange={update}
          onBack={() => setPhase("plan")}
          onSubmit={submit}
          error={error}
          onExample={loadExample}
        />
      )}
      {phase === "loading" && <LoadingState />}
      {phase === "results" && result && <Results result={result} input={input} onStartOver={startOver} />}
    </div>
  );
}
