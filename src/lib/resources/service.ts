import { CATEGORY_IDS, type CategoryId } from "../categories";
import { nycBenefitsPlatformProvider, nycOpenDataProvider } from "./nyc-open-data";
import { boroughForZip } from "./nyc-zip";
import { FALLBACK_211 } from "./fallback";
import type { Resource, ResourceProvider, ResourceSearchResult } from "./types";
import { verifiedLocalProvider } from "./verified-local";

/**
 * Resource service.
 *
 * The ONLY source of resource facts (names, links, descriptions). The model
 * contributes nothing here except the list of concern categories. If no
 * provider has a match, we show the 211 fallback — never AI-generated text.
 */

export const PROVIDERS: ResourceProvider[] = [nycOpenDataProvider, nycBenefitsPlatformProvider, verifiedLocalProvider];

/** Categories where the right help is usually inside the clinic, not a community program. */
const CLINIC_HANDLED: CategoryId[] = ["understanding_instructions", "language_communication", "technology_telehealth"];


export { FALLBACK_211 };

const MAX_PER_CATEGORY = 3;
const MAX_TOTAL = 8;

export async function searchResources(
  zip: string,
  rawCategories: string[],
  providers: ResourceProvider[] = PROVIDERS,
): Promise<ResourceSearchResult> {
  const categories = rawCategories.filter((c): c is CategoryId => (CATEGORY_IDS as readonly string[]).includes(c));
  const lookupCategories = categories.filter((c) => !CLINIC_HANDLED.includes(c));
  const borough = boroughForZip(zip);

  if (!borough) {
    return {
      zipStatus: "outside_nyc",
      borough: null,
      resources: [],
      uncoveredCategories: lookupCategories,
      providersUsed: [],
      fallback: FALLBACK_211,
      containsSampleData: false,
    };
  }

  const enabled = providers.filter((p) => p.isEnabled());
  const settled = await Promise.allSettled(
    enabled.map((p) => p.search({ categories: lookupCategories, zip, borough })),
  );

  const providersUsed = enabled.map((p, i) => ({ id: p.id, name: p.name, ok: settled[i].status === "fulfilled" }));
  const all: Resource[] = settled.flatMap((s) => (s.status === "fulfilled" ? s.value : []));

  // Dedupe by URL host+path; earlier providers (official datasets) win.
  const seen = new Set<string>();
  const unique = all.filter((r) => {
    const key = r.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "").toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Keep the list short: a few per concern, in the order of the patient's concerns.
  const chosen: Resource[] = [];
  for (const c of lookupCategories) {
    unique
      .filter((r) => r.categories.includes(c) && !chosen.includes(r))
      .slice(0, MAX_PER_CATEGORY)
      .forEach((r) => chosen.length < MAX_TOTAL && chosen.push(r));
  }

  const covered = new Set(chosen.flatMap((r) => r.categories));
  return {
    zipStatus: "nyc",
    borough,
    resources: chosen,
    uncoveredCategories: lookupCategories.filter((c) => !covered.has(c)),
    providersUsed,
    fallback: FALLBACK_211,
    containsSampleData: chosen.some((r) => r.verification === "sample_unverified"),
  };
}
