/**
 * Resource catalog routing: need category → support pathway → catalog resource →
 * one action → eligibility caveat.
 *
 * Deterministic and client-safe. The AI contributes only the concern categories
 * (via the guardrails); `signals.ts` contributes a few fixed topic ids read from
 * the patient's own words. Everything a patient sees comes from `catalog-data.ts`.
 *
 * PLAN rules:
 *  - "primary" options fill the first screen: at most three per concern, each a
 *    different kind of help. "more" options sit behind "More options".
 *  - `when` gates narrow programs on what the patient actually said. A broad
 *    category alone never unlocks a narrow program.
 *  - Options with an unconfirmed prerequisite carry `condition` ("If you have
 *    Medicaid") and are never presented as a match.
 */
import { CATEGORY_IDS, routeFor, type CategoryId } from "../categories";
import { APPROVED_HOSTS, CATALOG } from "./catalog-data";
import type { CatalogEntry, PathwayCard, SourceKind, SupportKind } from "./catalog-types";
import type { SignalId } from "./signals";

export type { CatalogEntry, PathwayCard } from "./catalog-types";

type When = (s: ReadonlySet<SignalId>) => boolean;
interface Rule {
  id: string;
  when?: When;
}
interface NeedPlan {
  primary: Rule[];
  more: Rule[];
}

const any =
  (...ids: SignalId[]): When =>
  (s) =>
    ids.some((i) => s.has(i));

/** Which catalog options can appear for each concern, and when. */
export const PLAN: Partial<Record<CategoryId, NeedPlan>> = {
  food_diet: {
    // A locator, a person, and an application — not three interchangeable maps.
    primary: [{ id: "nyc-food-help" }, { id: "lemontree-food-navigation" }, { id: "nyc-snap" }],
    more: [
      { id: "plentiful-reservations" },
      { id: "hra-partner-help" },
      { id: "nyc-access-screening" },
      { id: "foodbank-nyc-locator" },
      { id: "cityharvest-foodmap" },
      { id: "ny-social-care-networks" },
    ],
  },
  housing: {
    primary: [
      { id: "nyc-homebase", when: any("rent_or_eviction") },
      { id: "nyc-tenant-legal", when: any("rent_or_eviction") },
      { id: "ny-heap", when: any("energy_cost") },
    ],
    more: [
      { id: "hra-emergency-assistance", when: any("rent_or_eviction", "energy_cost") },
      { id: "housing-court-answers", when: any("rent_or_eviction") },
      { id: "nyc-access-screening" },
      { id: "hra-partner-help" },
      { id: "ny-social-care-networks" },
    ],
  },
  transportation: {
    // No car, or a long bus trip, unlocks nothing narrow by itself.
    primary: [
      { id: "nyc-fair-fares", when: any("transit_cost") },
      { id: "ny-medicaid-medical-transportation", when: any("medical_trip") },
      { id: "mta-access-a-ride", when: any("disability_transit") },
    ],
    more: [
      { id: "mta-reduced-fare", when: any("disability_transit") },
      { id: "mta-accessible-trip-tools", when: any("wheelchair", "disability_transit") },
      { id: "nyc-accessible-taxi-ehail", when: any("wheelchair") },
      { id: "cidny-benefits-navigation", when: any("disability_transit") },
    ],
  },
  caregiving: {
    primary: [
      { id: "nyc-childcare-referrals", when: (s) => s.has("childcare") || !s.has("adult_care") },
      { id: "ny-connects", when: (s) => s.has("adult_care") || !s.has("childcare") },
    ],
    more: [
      { id: "acs-childcare-vouchers", when: any("childcare") },
      { id: "nyc-aging-caregiver-support", when: any("adult_care") },
    ],
  },
  support_at_home: {
    primary: [{ id: "ny-connects" }],
    more: [{ id: "nyc-aging-caregiver-support", when: any("adult_care") }, { id: "ny-social-care-networks" }],
  },
  insurance: {
    primary: [
      { id: "cha-coverage-and-bills" },
      { id: "nysoh-enrollment-assistor" },
      { id: "nyc-hiicap", when: any("medicare") },
    ],
    more: [{ id: "nyc-care", when: any("uninsured") }, { id: "nyc-hiicap" }, { id: "nyc-health-enrollment-counselors" }],
  },
  medication_cost: {
    primary: [
      { id: "needymeds-pap" },
      { id: "cha-coverage-and-bills" },
      { id: "nyc-care", when: any("uninsured") },
    ],
    more: [{ id: "nyc-hiicap" }, { id: "paf-totalassist" }, { id: "healthwell" }],
  },
  equipment_cost: {
    // An equipment cost alone never promises a device: ADAPT needs an assistive-device need in the patient's words.
    primary: [{ id: "adapt-techworks-traid", when: any("assistive_device") }],
    more: [{ id: "nyrx-member-resources" }, { id: "cidny-benefits-navigation", when: any("disability") }],
  },
  accessibility: {
    primary: [
      { id: "adapt-techworks-traid", when: any("assistive_device") },
      { id: "cidny-benefits-navigation", when: any("disability", "disability_transit") },
      { id: "new-york-relay", when: any("hearing_speech") },
    ],
    more: [
      { id: "mta-accessible-trip-tools", when: any("wheelchair", "disability_transit") },
      { id: "nyc-accessible-taxi-ehail", when: any("wheelchair") },
      { id: "ny-connects" },
    ],
  },
  other: {
    primary: [],
    more: [{ id: "nyc-access-screening" }, { id: "hra-partner-help" }],
  },
  // Clinic-workflow concerns stay with the care team. These options appear ONLY
  // when the patient's words raise a separate, non-clinic problem.
  work_schedule: { primary: [{ id: "nyc-protected-time-off", when: any("employer_leave") }], more: [] },
  technology_telehealth: { primary: [{ id: "lifeline-phone-internet", when: any("phone_internet_cost") }], more: [] },
};

/** Short, kind context shown above a concern's options. */
export const NEED_NOTE: Partial<Record<CategoryId, string>> = {
  food_diet:
    "These are optional. If your main question is how to make the food plan work with the food you can get, your care team may be the best place to start.",
  work_schedule: "For appointment times, your clinic's scheduling team is still the best place to start.",
  equipment_cost: "Questions about which device or supplies you need are best for your care team.",
};

export const MAX_PRIMARY = 3;

export const KIND_LABEL: Record<SupportKind, string> = {
  locator: "Locator on the provider's site",
  booking: "Locator with pickup reservations",
  screener: "Benefits screener",
  person: "Help from a person",
  counselor: "Free counselor or advocate",
  enrollment: "Help enrolling",
  application: "How to apply",
  info: "Information",
  legal: "Legal help referrals",
  directory: "Directory of assistance programs",
  fund: "Grant or fund (if open)",
  ride: "Ride requests",
  paid: "Paid service",
  trip_info: "Trip planning tool",
  loan: "Device demos and short-term loans",
  phone_access: "Phone access service",
  rights: "Workplace rights information",
  city_services: "City services help",
};

/** Accurate source labels: only government sources are called "official". */
export function sourceLabel(e: Pick<CatalogEntry, "sourceKind" | "jurisdiction">): string {
  const byKind: Record<SourceKind, string> = {
    government:
      e.jurisdiction === "nys"
        ? "Official New York State resource"
        : e.jurisdiction === "federal"
          ? "Official federal resource"
          : "Official NYC resource",
    public_health_system: "Public health system",
    transit_authority: "Public transit authority",
    nonprofit: "Nonprofit organization",
    service_provider: "Service provider",
  };
  return byKind[e.sourceKind];
}

/* ---- Source integrity ---- */

/** Exact reviewed hosts. Parsed hostname must match exactly; no wildcards, no substring matches. */
export function isApprovedUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      (APPROVED_HOSTS as readonly string[]).includes(u.hostname)
    );
  } catch {
    return false;
  }
}

/** Wording that would promise eligibility, availability, or results. */
export const ELIGIBILITY_CLAIM =
  /\b(you (qualify|are eligible|are approved|will get|will receive|can get)|you're (eligible|approved)|(?<!not |no )guaranteed|verified|near you)\b/i;

export const BY_ID = new Map(CATALOG.map((e) => [e.id, e]));

// Fail fast on bad data.
for (const e of CATALOG) {
  if (!isApprovedUrl(e.url)) throw new Error(`Catalog entry ${e.id} links outside the approved hosts.`);
  if (e.evidence.humanVerifiedOn !== null) throw new Error(`Catalog entry ${e.id}: set humanVerifiedOn only after a person confirms it.`);
  if (e.status === "active" && ELIGIBILITY_CLAIM.test([e.goal, e.description, e.actionLabel, e.eligibilityNote].join(" ")))
    throw new Error(`Catalog entry ${e.id} makes an eligibility or availability claim.`);
}
for (const [need, plan] of Object.entries(PLAN)) {
  for (const r of [...plan.primary, ...plan.more]) {
    const e = BY_ID.get(r.id);
    if (!e || e.status !== "active") throw new Error(`PLAN for ${need} uses missing or inactive entry ${r.id}.`);
  }
}

/* ---- Selection ---- */

function toCard(e: CatalogEntry, need: CategoryId, placement: PathwayCard["placement"]): PathwayCard {
  const sourceUrl = e.evidence.sourceUrls.find(isApprovedUrl) ?? e.url;
  return {
    id: e.id,
    need,
    placement,
    goal: e.goal,
    name: e.name,
    operator: e.operator,
    kind: e.kind,
    kindLabel: KIND_LABEL[e.kind],
    description: e.description,
    condition: e.description.startsWith(e.condition ?? "\u0000") ? null : e.condition,
    actionLabel: e.actionLabel,
    url: e.url,
    eligibilityNote: e.eligibilityNote,
    sourceKind: e.sourceKind,
    sourceLabel: sourceLabel(e),
    sourceUrl,
    sourceReviewedOn: e.evidence.sourceReviewedOn,
    humanVerifiedOn: e.evidence.humanVerifiedOn,
  };
}

function isCategory(c: string): c is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(c);
}

/** Concerns that get looked up: community-routed ones, plus clinic ones a signal unlocks. */
export function supportCategories(categories: readonly string[], signals: readonly SignalId[] = []): CategoryId[] {
  const s = new Set(signals);
  return categories.filter(isCategory).filter((c) => {
    if (routeFor(c) !== "care_team") return true;
    const plan = PLAN[c];
    return !!plan && [...plan.primary, ...plan.more].some((r) => r.when?.(s));
  });
}

/** True when this concern has at least one option for what the patient said. */
export function hasCatalogSupport(category: CategoryId, signals: readonly SignalId[] = []): boolean {
  const plan = PLAN[category];
  if (!plan) return false;
  if (!supportCategories([category], signals).length) return false;
  const s = new Set(signals);
  return [...plan.primary, ...plan.more].some((r) => !r.when || r.when(s));
}

/**
 * The cards for these concerns, in the patient's order. Each provider appears
 * once: first-screen placements are assigned before "More options".
 */
export function selectPathways(rawCategories: readonly string[], signals: readonly SignalId[] = []): PathwayCard[] {
  const s = new Set(signals);
  const needs = supportCategories(rawCategories, signals);
  const used = new Set<string>();
  const cards: PathwayCard[] = [];

  for (const need of needs) {
    const plan = PLAN[need];
    if (!plan) continue;
    const kinds = new Set<SupportKind>();
    let count = 0;
    for (const r of plan.primary) {
      if (count >= MAX_PRIMARY || used.has(r.id) || (r.when && !r.when(s))) continue;
      const e = BY_ID.get(r.id)!;
      if (kinds.has(e.kind)) continue;
      kinds.add(e.kind);
      used.add(e.id);
      cards.push(toCard(e, need, "primary"));
      count++;
    }
  }
  for (const need of needs) {
    const plan = PLAN[need];
    if (!plan) continue;
    for (const r of [...plan.primary, ...plan.more]) {
      if (used.has(r.id) || (r.when && !r.when(s))) continue;
      used.add(r.id);
      cards.push(toCard(BY_ID.get(r.id)!, need, "more"));
    }
  }
  // Keep cards grouped by concern, first-screen cards first.
  const order = new Map(needs.map((n, i) => [n, i]));
  return cards
    .map((c, i) => ({ c, i }))
    .sort((a, b) => order.get(a.c.need)! - order.get(b.c.need)! || (a.c.placement === b.c.placement ? a.i - b.i : a.c.placement === "primary" ? -1 : 1))
    .map((x) => x.c);
}

/** Active vs. inactive bookkeeping, for tests and maintainers. */
export const ACTIVE_IDS = CATALOG.filter((e) => e.status === "active").map((e) => e.id);
export const INACTIVE_IDS = CATALOG.filter((e) => e.status === "inactive").map((e) => e.id);
