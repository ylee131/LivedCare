import type { EvalRun } from "./types";

/**
 * The most recent live evaluation recorded with `npm run eval:live`.
 * This file is overwritten by that script. `null` means no run has been
 * recorded yet — the dashboard then says so instead of showing results.
 */
export const RECORDED_LIVE_RUN: EvalRun | null = null;
