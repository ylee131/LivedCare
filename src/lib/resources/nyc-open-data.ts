import { z } from "zod";
import type { CategoryId } from "../categories";
import type { Resource, ResourceProvider, ResourceQuery } from "./types";

/**
 * NYC Open Data — "Benefits and Programs" dataset (Socrata SODA API).
 *
 * Disabled by default. Turn on with NYC_OPEN_DATA_ENABLED=true once the
 * dataset id and field names have been confirmed against
 * https://data.cityofnewyork.us (the build environment for this MVP could not
 * reach it). Field mapping below is deliberately tolerant: records are only
 * used if they have a program name and an https URL, and nothing is ever
 * filled in by AI.
 */

const DATASET_ID = process.env.NYC_OPEN_DATA_DATASET_ID || "kvhd-5fmu";
const BASE = "https://data.cityofnewyork.us/resource";
const CACHE_MS = 6 * 60 * 60 * 1000;

const RecordSchema = z
  .object({
    program_name: z.string().optional(),
    page_title: z.string().optional(),
    brief_excerpt: z.string().optional(),
    program_description: z.string().optional(),
    program_category: z.string().optional(),
    program_url: z.string().optional(),
    url_of_online_application: z.string().optional(),
    learn_more_url: z.string().optional(),
    how_to_apply_summary: z.string().optional(),
  })
  .passthrough();

/** Keyword map from dataset text to our categories. */
const KEYWORDS: [CategoryId, RegExp][] = [
  ["food_diet", /\b(food|snap|nutrition|meal|wic|pantry)\b/i],
  ["insurance", /\b(health insurance|medicaid|medicare|coverage|health plan)\b/i],
  ["medication_cost", /\b(prescription|medication|drug|pharmacy|health care cost)\b/i],
  ["transportation", /\b(transport|transit|fare|ride|metrocard|paratransit)\b/i],
  ["caregiving", /\b(child ?care|caregiv|after.?school|day ?care)\b/i],
  ["housing", /\b(housing|rent|shelter|homeless|eviction|utility|heating)\b/i],
  ["accessibility", /\b(disabilit|accessib)\b/i],
  ["work_schedule", /\b(employment|job|paid sick|leave)\b/i],
];

let cache: { at: number; data: Resource[] } | null = null;

/** Only https links on government domains are kept from the dataset. */
function isGovUrl(u: string): boolean {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && /(^|\.)[a-z0-9-]+\.gov$/i.test(url.hostname);
  } catch {
    return false;
  }
}

function pickUrl(r: z.infer<typeof RecordSchema>): string | null {
  for (const u of [r.program_url, r.learn_more_url, r.url_of_online_application]) {
    if (u && isGovUrl(u.trim())) return u.trim();
  }
  return null;
}

export function mapRecord(raw: unknown, index: number): Resource | null {
  const parsed = RecordSchema.safeParse(raw);
  if (!parsed.success) return null;
  const r = parsed.data;
  const name = (r.program_name || r.page_title || "").trim().slice(0, 120);
  const url = pickUrl(r);
  if (!name || !url) return null;
  const description = (r.brief_excerpt || r.program_description || "").trim().slice(0, 280);
  const haystack = `${name} ${r.program_category ?? ""} ${description}`;
  const categories = KEYWORDS.filter(([, re]) => re.test(haystack)).map(([c]) => c);
  if (categories.length === 0) return null;
  return {
    id: `nyc-od-${index}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`,
    name,
    description: description || "A New York City benefit or program.",
    categories,
    howToStart: (r.how_to_apply_summary || "Visit the official page to learn more and check if it may fit you.").slice(0, 200),
    url,
    coverage: "citywide",
    provider: "nyc_open_data",
    providerLabel: "City of New York benefits list",
    verification: "official_dataset",
    verifiedOn: null,
    directFor: [],
    eligibilityNote: null,
  };
}

async function loadAll(): Promise<Resource[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (process.env.NYC_OPEN_DATA_APP_TOKEN) headers["X-App-Token"] = process.env.NYC_OPEN_DATA_APP_TOKEN;
  const res = await fetch(`${BASE}/${DATASET_ID}.json?$limit=500`, {
    headers,
    signal: AbortSignal.timeout(5000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`NYC Open Data responded ${res.status}`);
  const json: unknown = await res.json();
  if (!Array.isArray(json)) throw new Error("Unexpected NYC Open Data response");
  const data = json.map(mapRecord).filter((r): r is Resource => r !== null);
  cache = { at: Date.now(), data };
  return data;
}

export const nycOpenDataProvider: ResourceProvider = {
  id: "nyc_open_data",
  name: "NYC Open Data — Benefits and Programs",
  isEnabled: () => process.env.NYC_OPEN_DATA_ENABLED === "true",
  async search(query: ResourceQuery) {
    if (!query.borough) return [];
    const all = await loadAll();
    return all.filter((r) => r.categories.some((c) => query.categories.includes(c)));
  },
};

/** Placeholder for a future NYC Benefits Platform integration. */
export const nycBenefitsPlatformProvider: ResourceProvider = {
  id: "nyc_benefits_platform",
  name: "NYC Benefits Platform (planned)",
  isEnabled: () => false,
  async search() {
    return [];
  },
};
