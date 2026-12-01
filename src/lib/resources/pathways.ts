import type { CategoryId } from "../categories";

/**
 * Support pathways: need category → support pathway → official resource →
 * one concrete action → eligibility caveat.
 *
 * Everything here is fixed, owner-written data. The AI never contributes to
 * it: the model only names a concern CATEGORY, and this table decides what
 * the patient sees for that category. There is no eligibility engine — we
 * never ask about income, household, immigration status, or disability, and
 * we never say anyone qualifies.
 *
 * To add a new need later (transportation, housing…), add pathways for that
 * category below. Only food is built today.
 *
 * VERIFICATION: these links were provided by the project owner from official
 * NYC sources, but this build environment could not reach those sites to
 * re-check them. `verifiedOn` therefore stays null and the UI never calls
 * them "checked" or "verified". After a person opens each link and confirms
 * it, set `verifiedOn` to that date (YYYY-MM-DD).
 */

export interface SupportPathway {
  id: string;
  /** The concern category this pathway answers. */
  need: CategoryId;
  /** Patient-facing group heading, e.g. "Find food near me". */
  group: string;
  /** Short type of support, e.g. "Food locations". */
  supportType: string;
  /** The official program or tool name. */
  name: string;
  description: string;
  /** Why it may help, tied to the concern. Always hedged ("may"). */
  whyItMayHelp: string;
  /** For pathways that only apply in some situations. Never assumes the situation. */
  condition: string | null;
  /** One concrete action. */
  actionLabel: string;
  url: string;
  /** Who publishes the official source. */
  sourceLabel: string;
  coverage: "citywide";
  eligibilityNote: string;
  /** Date a person last checked the official source, or null if not yet checked. */
  verifiedOn: string | null;
}

/** Official domains a pathway link may point to. Anything else is rejected. */
export const OFFICIAL_HOSTS = ["finder.nyc.gov", "access.nyc.gov", "www.nyc.gov", "www.211.org"] as const;

export function isOfficialUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (OFFICIAL_HOSTS as readonly string[]).includes(u.hostname);
  } catch {
    return false;
  }
}

/** Words a pathway must never use: they would promise eligibility or results. */
export const ELIGIBILITY_CLAIM = /\b(you (qualify|are eligible|are approved|will get|will receive|can get)|you're (eligible|approved)|guaranteed)\b/i;

export const PATHWAYS: SupportPathway[] = [
  {
    id: "food-help-nyc",
    need: "food_diet",
    group: "Find food near me",
    supportType: "Food locations",
    name: "Food Help NYC",
    description: "Find food locations near you using NYC's official food locator.",
    whyItMayHelp:
      "If getting enough food is hard right now, this map may help you find places like food pantries and community meal sites.",
    condition: null,
    actionLabel: "Find food locations",
    url: "https://finder.nyc.gov/foodhelp/",
    sourceLabel: "City of New York",
    coverage: "citywide",
    eligibilityNote: "Each location sets its own hours and rules. Please check before you go.",
    verifiedOn: null,
  },
  {
    id: "access-nyc-screener",
    need: "food_diet",
    group: "Help paying for groceries",
    supportType: "Benefits screening",
    name: "ACCESS NYC",
    description:
      "Answer a few questions to see which city programs, like SNAP (food stamps), may be worth looking into.",
    whyItMayHelp:
      "If paying for groceries is part of what makes the plan hard, this screener can point you to programs that may help with food costs.",
    condition: null,
    actionLabel: "Check potential eligibility",
    url: "https://access.nyc.gov/eligibility/",
    sourceLabel: "City of New York",
    coverage: "citywide",
    eligibilityNote:
      "The screener shows programs you may want to look into. It is not an application, and only the program can decide who qualifies.",
    verifiedOn: null,
  },
  {
    id: "hra-partner-organizations",
    need: "food_diet",
    group: "Get help applying",
    supportType: "Help from a person",
    name: "Find a Partner Organization",
    description:
      "Community organizations that work with the city can help you understand programs and fill out applications.",
    whyItMayHelp: "If forms or applications feel like a lot, a person at one of these organizations may be able to walk you through them.",
    condition: null,
    actionLabel: "Find someone to help",
    url: "https://www.nyc.gov/site/hra/partners/find-a-partner-organization.page",
    sourceLabel: "NYC Human Resources Administration",
    coverage: "citywide",
    eligibilityNote: "Each organization offers different services. They can't promise that you'll be approved for a program.",
    verifiedOn: null,
  },
  {
    id: "medicaid-social-care-network",
    need: "food_diet",
    group: "Medicaid-related food support",
    supportType: "Information",
    name: "Social Care Networks",
    description: "If you have Medicaid, you may want to learn about Social Care Networks, which connect some members to help with needs like food.",
    whyItMayHelp:
      "Some Medicaid members may be connected to food support through these networks. Your Medicaid plan or care team can tell you more.",
    condition: "If you have Medicaid",
    actionLabel: "Learn about Social Care Networks",
    url: "https://www.nyc.gov/site/hra/help/social-care-network.page",
    sourceLabel: "NYC Human Resources Administration",
    coverage: "citywide",
    eligibilityNote: "Only for some people with Medicaid. Services and rules vary.",
    verifiedOn: null,
  },
];

// Fail fast if anyone adds a non-official link or an eligibility promise.
for (const p of PATHWAYS) {
  if (!isOfficialUrl(p.url)) throw new Error(`Pathway ${p.id} must link to an official source.`);
  const copy = [p.description, p.whyItMayHelp, p.eligibilityNote, p.actionLabel].join(" ");
  if (ELIGIBILITY_CLAIM.test(copy)) throw new Error(`Pathway ${p.id} makes an eligibility claim.`);
}

/** Pathways for the given concern categories, in table order. Unknown strings are ignored. */
export function pathwaysFor(categories: readonly string[]): SupportPathway[] {
  return PATHWAYS.filter((p) => categories.includes(p.need));
}

/** Categories that have pathway support. */
export const PATHWAY_NEEDS: CategoryId[] = [...new Set(PATHWAYS.map((p) => p.need))];
