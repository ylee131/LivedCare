import { z } from "zod";
import { CATEGORY_IDS } from "@/lib/categories";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { searchResources } from "@/lib/resources/service";

// POST (not GET) so the ZIP code never appears in URLs or access logs.
const Body = z.object({
  zip: z.string().regex(/^\d{5}$/, "Please enter a 5-digit ZIP code."),
  categories: z.array(z.enum(CATEGORY_IDS)).max(CATEGORY_IDS.length),
});

export async function POST(req: Request) {
  if (!rateLimit(`resources:${clientKey(req)}`, 30, 60_000)) {
    return Response.json({ error: "Please try again in a minute." }, { status: 429 });
  }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Please check your ZIP code." }, { status: 400 });
  }
  const result = await searchResources(parsed.data.zip, parsed.data.categories);
  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
