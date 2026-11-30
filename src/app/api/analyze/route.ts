import { AnalysisError, analyzeCarePlan } from "@/lib/analyze";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { AnalyzeRequestSchema } from "@/lib/schema";

export const maxDuration = 120;

const MESSAGES: Record<AnalysisError["code"], { status: number; message: string }> = {
  not_configured: {
    status: 503,
    message: "Live analysis isn't set up on this copy of LivedCare yet, so a Care Plan Check can't be made right now.",
  },
  refused: { status: 422, message: "We couldn't check this plan. Please try rewording it, or try again later." },
  invalid_output: { status: 502, message: "Something went wrong while organizing your plan. Please try again." },
  upstream: { status: 502, message: "We're having trouble right now. Please try again in a minute." },
  rate_limited: { status: 429, message: "A lot of people are using LivedCare right now. Please try again in a minute." },
};

export async function POST(req: Request) {
  if (!rateLimit(`analyze:${clientKey(req)}`, 10, 60_000)) {
    return Response.json({ error: MESSAGES.rate_limited.message }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Please try again." }, { status: 400 });
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const tooLong = first?.code === "too_big";
    return Response.json(
      {
        error: tooLong
          ? "That's a lot of text. Please shorten it to the most important parts."
          : first?.message ?? "Please check what you entered.",
      },
      { status: 400 },
    );
  }

  try {
    const result = await analyzeCarePlan(parsed.data);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    // Privacy: log only the error category — never the patient's text.
    const code = err instanceof AnalysisError ? err.code : "upstream";
    console.error(`[analyze] failed: ${code}`);
    const m = MESSAGES[code];
    return Response.json({ error: m.message, code }, { status: m.status });
  }
}
