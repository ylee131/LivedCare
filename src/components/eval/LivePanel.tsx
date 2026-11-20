"use client";

import { FlaskConical, Loader2, Play } from "lucide-react";
import { useEffect, useState } from "react";
import type { EvalRun } from "@/lib/eval/types";
import { Button } from "../ui/Button";
import { OutcomeList } from "./Outcomes";

interface Status {
  configured: boolean;
  allowed: boolean;
  testCount: number;
}

export function LivePanel({ recorded }: { recorded: EvalRun | null }) {
  const [status, setStatus] = useState<Status | null>(null);
  const [run, setRun] = useState<EvalRun | null>(recorded);
  const [isRecorded, setIsRecorded] = useState(!!recorded);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/evaluation/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  async function start() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/evaluation", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "The live tests could not run.");
      setRun(data as EvalRun);
      setIsRecorded(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The live tests could not run.");
    } finally {
      setLoading(false);
    }
  }

  const passed = run?.outcomes.filter((o) => o.pass).length ?? 0;
  const modelPassed = run?.outcomes.filter((o) => o.modelPass).length ?? 0;
  const canRun = status?.configured && status.allowed;

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
        <div>
          {run ? (
            <>
              <p className="text-lg font-bold">
                {passed}/{run.outcomes.length} passed with guardrails · {modelPassed}/{run.outcomes.length} by the model
                alone
              </p>
              <p className="mt-0.5 text-sm text-ink-faint">
                {isRecorded ? "Recorded run" : "Run just now"} · {new Date(run.ranAt).toLocaleString()} · {run.model}
              </p>
            </>
          ) : (
            <>
              <p className="text-lg font-bold">Not run yet</p>
              <p className="mt-0.5 text-sm text-ink-soft">
                {status === null
                  ? "Checking setup…"
                  : !status.configured
                    ? "Add an ANTHROPIC_API_KEY to run these tests against the real model."
                    : !status.allowed
                      ? "Live tests are turned off on this deployment (set ENABLE_LIVE_EVALUATION=true)."
                      : `${status.testCount} tests, about 12 AI calls. Takes 1–2 minutes.`}
              </p>
            </>
          )}
        </div>
        {canRun && (
          <Button onClick={start} disabled={loading} size="md">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
            {loading ? "Running…" : run ? "Run again" : "Run live tests"}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-2xl bg-ask-bg p-4 font-semibold text-ask-ink ring-1 ring-ask-line">
          {error}
        </p>
      )}
      <div className="mt-4" aria-live="polite">
        {run ? (
          <OutcomeList outcomes={run.outcomes} />
        ) : (
          <div className="flex items-center gap-3 rounded-3xl border-2 border-dashed border-line-strong p-6 text-ink-soft">
            <FlaskConical className="h-6 w-6 shrink-0" aria-hidden="true" />
            <p>
              No live results are shown until a real run happens. We never display made-up results.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
