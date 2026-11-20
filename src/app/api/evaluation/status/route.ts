import { connection } from "next/server";
import { isAiConfigured } from "@/lib/analyze";
import { liveEvalAllowed } from "@/lib/eval/config";
import { LIVE_TEST_COUNT } from "@/lib/eval/live-suite";

export async function GET() {
  await connection(); // evaluate env at request time, not build time
  return Response.json({ configured: isAiConfigured(), allowed: liveEvalAllowed(), testCount: LIVE_TEST_COUNT });
}
