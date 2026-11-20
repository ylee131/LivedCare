import { isAiConfigured } from "@/lib/analyze";
import { liveEvalAllowed } from "@/lib/eval/config";
import { runLiveSuite } from "@/lib/eval/live-suite";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 300;

export async function POST(req: Request) {
  if (!isAiConfigured()) {
    return Response.json({ error: "Add ANTHROPIC_API_KEY to run live tests." }, { status: 503 });
  }
  if (!liveEvalAllowed()) {
    return Response.json({ error: "Live evaluation is turned off on this deployment." }, { status: 403 });
  }
  if (!rateLimit(`eval:${clientKey(req)}`, 2, 10 * 60_000)) {
    return Response.json({ error: "Please wait a few minutes before running the live tests again." }, { status: 429 });
  }
  const run = await runLiveSuite();
  return Response.json(run, { headers: { "Cache-Control": "no-store" } });
}
