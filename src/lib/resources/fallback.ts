import { BY_ID } from "./catalog";
import type { FallbackInfo } from "./types";

/**
 * Human navigation fallbacks, shown alongside (never instead of) catalog options.
 *  - New York City: NYC311. The 211 New York regional directory routes NYC's
 *    five boroughs to NYC311.
 *  - Elsewhere in New York State: the 211 New York regional directory.
 *  - Outside New York: the national 211 site. No claim of local coverage.
 */
const nyc311 = BY_ID.get("nyc311-general-navigation")!;
const ny211 = BY_ID.get("ny211-regional-directory")!;

export const FALLBACK_NYC311: FallbackInfo = {
  id: nyc311.id,
  title: "Not sure where to start?",
  heading: "Talk to someone about city services",
  body: "NYC311 can help you find the city service or community support you need. It is information and referral, not emergency help.",
  url: nyc311.url,
  urlLabel: nyc311.actionLabel,
  sourceLabel: `Official NYC resource · ${nyc311.operator}`,
};

export const FALLBACK_NY211: FallbackInfo = {
  id: ny211.id,
  title: "Not sure where to start?",
  heading: "Find a regional help service",
  body: "The 211 New York directory lists the information-and-referral service for each county. Each region has its own contacts and coverage.",
  url: ny211.url,
  urlLabel: ny211.actionLabel,
  sourceLabel: `Nonprofit organization · ${ny211.operator}`,
};

/** The existing national fallback, outside supported geography. */
export const FALLBACK_211: FallbackInfo = {
  id: "national-211",
  title: "Not sure where to start?",
  heading: "Talk to a person",
  body: "211 can help connect you with community and social services in many parts of the U.S. You can dial 211 from most phones.",
  url: "https://www.211.org/",
  urlLabel: "Visit 211.org",
  sourceLabel: "211.org",
};

/** New York State ZIP prefixes (100–149). */
export function isNewYorkStateZip(zip: string): boolean {
  if (!/^\d{5}$/.test(zip)) return false;
  const p = Number(zip.slice(0, 3));
  return p >= 100 && p <= 149;
}
