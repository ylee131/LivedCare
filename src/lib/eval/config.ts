/** Live evaluation costs ~19 model calls, so it is opt-in outside local development. */
export function liveEvalAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ENABLE_LIVE_EVALUATION === "true";
}
