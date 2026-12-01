import { CATEGORY_IDS, type CategoryId } from "../categories";
import { isApprovedUrl, selectPathways, supportCategories } from "./catalog";
import { FALLBACK_211, FALLBACK_NY211, FALLBACK_NYC311, isNewYorkStateZip } from "./fallback";
import { nycBenefitsPlatformProvider, nycOpenDataProvider } from "./nyc-open-data";
import { boroughForZip } from "./nyc-zip";
import { SIGNAL_IDS, type SignalId } from "./signals";
import type { Resource, ResourceProvider, ResourceSearchResult } from "./types";

/**
 * Resource service.
 *
 * The ONLY source of resource facts (names, links, descriptions, caveats). The
 * model contributes nothing here except the list of concern categories; the
 * browser adds fixed signal ids read from the patient's own words. If nothing
 * fits, the patient gets human navigation (NYC311 / 211) — never AI text.
 */

export const PROVIDERS: ResourceProvider[] = [nycOpenDataProvider, nycBenefitsPlatformProvider];

export { FALLBACK_211, FALLBACK_NYC311 };

/** Extra listings from the city's online benefits list, per concern. */
const MAX_EXTRA_PER_CATEGORY = 2;

export async function searchResources(
  zip: string,
  rawCategories: string[],
  providers: ResourceProvider[] = PROVIDERS,
  rawSignals: string[] = [],
): Promise<ResourceSearchResult> {
  const signals = rawSignals.filter((s): s is SignalId => (SIGNAL_IDS as readonly string[]).includes(s));
  const categories = rawCategories.filter((c): c is CategoryId => (CATEGORY_IDS as readonly string[]).includes(c));
  const lookupCategories = supportCategories(categories, signals);
  const borough = boroughForZip(zip);

  if (!borough) {
    const inState = isNewYorkStateZip(zip);
    return {
      zipStatus: "outside_nyc",
      borough: null,
      pathways: [],
      resources: [],
      uncoveredCategories: lookupCategories,
      providersUsed: [],
      fallback: inState ? FALLBACK_NY211 : FALLBACK_211,
      secondaryFallback: inState ? FALLBACK_211 : null,
      containsSampleData: false,
    };
  }

  const pathways = selectPathways(lookupCategories, signals);

  const enabled = providers.filter((p) => p.isEnabled());
  const settled = await Promise.allSettled(enabled.map((p) => p.search({ categories: lookupCategories, zip, borough })));
  const providersUsed = enabled.map((p, i) => ({ id: p.id, name: p.name, ok: settled[i].status === "fulfilled" }));
  const all: Resource[] = settled.flatMap((s) => (s.status === "fulfilled" ? s.value : []));

  // Never repeat a catalog destination; only approved hosts; one listing per URL.
  const key = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "").toLowerCase();
  const seen = new Set(pathways.map((p) => key(p.url)));
  const unique = all.filter((r) => {
    if (!isApprovedUrl(r.url)) return false;
    const k = key(r.url);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const chosen: Resource[] = [];
  for (const c of lookupCategories) {
    unique
      .filter((r) => r.categories.includes(c) && !chosen.includes(r))
      .slice(0, MAX_EXTRA_PER_CATEGORY)
      .forEach((r) => chosen.push(r));
  }

  const covered = new Set<CategoryId>([...chosen.flatMap((r) => r.categories), ...pathways.map((p) => p.need)]);
  return {
    zipStatus: "nyc",
    borough,
    pathways,
    resources: chosen,
    uncoveredCategories: lookupCategories.filter((c) => !covered.has(c)),
    providersUsed,
    fallback: FALLBACK_NYC311,
    secondaryFallback: null,
    containsSampleData: chosen.some((r) => r.verification === "sample_unverified"),
  };
}
