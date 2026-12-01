import { z } from "zod";
import { CATEGORY_IDS } from "@/lib/categories";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { PROVIDERS, searchResources } from "@/lib/resources/service";
import { SIGNAL_IDS } from "@/lib/resources/signals";

// POST (not GET) so the ZIP code never appears in URLs or access logs.
const Body = z.object({
  zip: z.string().regex(/^\d{5}$/, "Please enter a 5-digit ZIP code."),
  categories: z.array(z.enum(CATEGORY_IDS)).max(CATEGORY_IDS.length),
  // Fixed topic ids only — never the patient's words.
  signals: z.array(z.enum(SIGNAL_IDS)).max(SIGNAL_IDS.length).default([]),
});

export async function POST(req: Request) {
  if (!rateLimit(`resources:${clientKey(req)}`, 30, 60_000)) {
    return Response.json({ error: "Please try again in a minute." }, { status: 429 });
  }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Please check your ZIP code." }, { status: 400 });
  }
  const result = await searchResources(parsed.data.zip, parsed.data.categories, PROVIDERS, parsed.data.signals);
  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
