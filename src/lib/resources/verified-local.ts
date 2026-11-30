import type { Resource, ResourceProvider, ResourceQuery } from "./types";

/**
 * Manually curated NYC listings.
 *
 * IMPORTANT: These entries point to official program websites, but they have
 * NOT yet been re-verified by a person for this build (no network access was
 * available when they were written). They are marked `sample_unverified` and
 * the UI labels them "Sample listing". Before using LivedCare with real
 * patients, a person should confirm each entry against its official source,
 * then set `verification: "verified"` and `verifiedOn` to the date checked.
 *
 * Rules for this file:
 *  - Only official program pages. No phone numbers unless confirmed.
 *  - Describe what a program is, never who qualifies.
 */
export const LOCAL_RESOURCES: Resource[] = [
  {
    id: "access-nyc",
    name: "ACCESS NYC",
    description:
      "A City of New York website where you can learn about and screen for benefits like food help (SNAP), cash assistance, child care, and health coverage.",
    categories: ["food_diet", "medication_cost", "caregiving", "housing", "insurance", "other"],
    howToStart: "Answer a few questions on the website to see programs that may fit you.",
    url: "https://access.nyc.gov/",
    coverage: "citywide",
    provider: "verified_local",
    providerLabel: "Curated NYC listing",
    verification: "sample_unverified",
    verifiedOn: null,
    directFor: ["food_diet", "caregiving"],
    eligibilityNote: "Each program has its own eligibility rules.",
  },
  {
    id: "nyc-care",
    name: "NYC Care",
    description:
      "A NYC Health + Hospitals program that offers low-cost and no-cost health care services for New Yorkers who don't qualify for or can't afford health insurance.",
    categories: ["medication_cost", "insurance"],
    howToStart: "Visit the website to learn whether it may be an option for you.",
    url: "https://www.nyccare.nyc/",
    coverage: "citywide",
    provider: "verified_local",
    providerLabel: "Curated NYC listing",
    verification: "sample_unverified",
    verifiedOn: null,
    directFor: [],
    eligibilityNote: "For New Yorkers who don't qualify for or can't afford health insurance.",
  },
  {
    id: "ny-state-of-health",
    name: "NY State of Health",
    description: "New York State's official health plan marketplace, where people can compare and apply for health insurance.",
    categories: ["insurance", "medication_cost"],
    howToStart: "Visit the website to compare plans or find free help applying.",
    url: "https://nystateofhealth.ny.gov/",
    coverage: "citywide",
    provider: "verified_local",
    providerLabel: "Curated NYC listing",
    verification: "sample_unverified",
    verifiedOn: null,
    directFor: ["insurance"],
    eligibilityNote: "Costs and eligibility depend on the plan and your situation.",
  },
  {
    id: "medicaid-transportation",
    name: "Medicaid transportation (New York State)",
    description:
      "For people with Medicaid, New York State may arrange non-emergency rides to medical appointments. Rides usually need to be booked ahead of time.",
    categories: ["transportation"],
    howToStart: "If you have Medicaid, visit the website to learn how rides are booked.",
    url: "https://www.medanswering.com/",
    coverage: "citywide",
    provider: "verified_local",
    providerLabel: "Curated NYC listing",
    verification: "sample_unverified",
    verifiedOn: null,
    directFor: ["transportation"],
    eligibilityNote: "Only for people who have Medicaid.",
  },
  {
    id: "access-a-ride",
    name: "MTA Access-A-Ride",
    description:
      "The MTA's paratransit service for people with disabilities or health conditions that make it hard to use buses or subways for some or all trips.",
    categories: ["transportation", "accessibility"],
    howToStart: "Visit the MTA page to learn how to apply. An application is required.",
    url: "https://new.mta.info/accessibility/paratransit",
    coverage: "citywide",
    provider: "verified_local",
    providerLabel: "Curated NYC listing",
    verification: "sample_unverified",
    verifiedOn: null,
    directFor: ["transportation", "accessibility"],
    eligibilityNote: "For people with qualifying disabilities or health conditions. An application is required.",
  },
  {
    id: "nyc-311",
    name: "NYC 311",
    description:
      "New York City's main line for non-emergency city services and information, including help finding housing, caregiving, and other support programs.",
    categories: ["housing", "caregiving", "support_at_home", "accessibility", "other"],
    howToStart: "Dial 311 in NYC, or use the website to search for a service.",
    url: "https://portal.311.nyc.gov/",
    coverage: "citywide",
    provider: "verified_local",
    providerLabel: "Curated NYC listing",
    verification: "sample_unverified",
    verifiedOn: null,
    directFor: [],
    eligibilityNote: null,
  },
];

export const verifiedLocalProvider: ResourceProvider = {
  id: "verified_local",
  name: "Curated NYC listings",
  isEnabled: () => true,
  async search(query: ResourceQuery) {
    if (!query.borough) return [];
    return LOCAL_RESOURCES.filter(
      (r) =>
        r.categories.some((c) => query.categories.includes(c)) &&
        (r.coverage === "citywide" || (r.boroughs ?? []).includes(query.borough!)),
    );
  },
};
