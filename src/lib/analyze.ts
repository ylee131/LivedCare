import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { applyGuardrails } from "./guardrails";
import { findDemoByInput } from "./examples";
import { redactIdentifyingInfo } from "./privacy";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt";
import { AiAnalysisSchema, type AiAnalysis, type AnalysisResult, type AnalyzeRequest } from "./schema";

export const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

export class AnalysisError extends Error {
  constructor(
    public code: "not_configured" | "refused" | "invalid_output" | "upstream" | "rate_limited",
    message: string,
  ) {
    super(message);
  }
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  // Reads ANTHROPIC_API_KEY from the server environment. Never sent to the browser.
  client ??= new Anthropic({ maxRetries: 2, timeout: 90_000 });
  return client;
}

/** Calls Claude and returns raw, schema-validated (but not yet guard-railed) output. */
export async function callModel(input: AnalyzeRequest): Promise<AiAnalysis> {
  const response = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    // Server-side fallback: if a safety classifier declines, the API retries on
    // a fallback model inside the same call instead of failing outright.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: {
      effort: "medium",
      format: betaZodOutputFormat(AiAnalysisSchema),
    },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserMessage(input) }],
  });

  if (response.stop_reason === "refusal") {
    throw new AnalysisError("refused", "The request could not be completed.");
  }
  if (response.stop_reason === "max_tokens") {
    throw new AnalysisError("invalid_output", "The response was cut off.");
  }
  const parsed = response.parsed_output;
  if (!parsed) throw new AnalysisError("invalid_output", "The response did not match the expected format.");
  // Re-validate defensively; the SDK already parsed against the same schema.
  const checked = AiAnalysisSchema.safeParse(parsed);
  if (!checked.success) throw new AnalysisError("invalid_output", "The response did not match the expected format.");
  return checked.data;
}

/**
 * Full pipeline: redact → model (or labeled sample) → guardrails.
 * Patient text is never logged.
 */
export async function analyzeCarePlan(request: AnalyzeRequest): Promise<AnalysisResult> {
  const plan = redactIdentifyingInfo(request.carePlan);
  const life = redactIdentifyingInfo(request.lifeContext);
  const input: AnalyzeRequest = { ...request, carePlan: plan.text, lifeContext: life.text };

  let raw: AiAnalysis;
  let source: AnalysisResult["source"] = "live";

  if (isAiConfigured()) {
    try {
      raw = await callModel(input);
    } catch (err) {
      if (err instanceof AnalysisError) throw err;
      if (err instanceof Anthropic.RateLimitError) throw new AnalysisError("rate_limited", "Too many requests.");
      if (err instanceof Anthropic.AuthenticationError) throw new AnalysisError("not_configured", "API key rejected.");
      if (err instanceof Anthropic.APIError || err instanceof Anthropic.APIConnectionError) {
        throw new AnalysisError("upstream", "The AI service is unavailable.");
      }
      throw new AnalysisError("upstream", "Unexpected error.");
    }
  } else {
    const demo = findDemoByInput(request);
    if (!demo) {
      throw new AnalysisError(
        "not_configured",
        "Live analysis isn't set up on this copy of CareBridge yet. You can still try one of the examples.",
      );
    }
    raw = demo.sample;
    source = "sample";
  }

  const guarded = applyGuardrails(raw, {
    carePlan: input.carePlan,
    lifeContext: input.lifeContext,
    selectedTopics: input.selectedTopics,
    confidence: input.confidence,
  });

  return { ...guarded, source, redactions: plan.count + life.count };
}
