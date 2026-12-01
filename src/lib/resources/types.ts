import type { PathwayCard } from "./catalog-types";
import type { CategoryId } from "../categories";

/**
 * How much we trust a resource record. Shown to the patient.
 *  - verified:          checked by a person against the official source on `verifiedOn`.
 *  - official_dataset:  loaded live from an official government dataset.
 *  - sample_unverified: placeholder listing pointing to an official site; details
 *                       must be confirmed before this app is used with real patients.
 */
export type VerificationStatus = "verified" | "official_dataset" | "sample_unverified";

export type ProviderId = "nyc_open_data" | "nyc_benefits_platform";

export interface Resource {
  id: string;
  name: string;
  description: string;
  categories: CategoryId[];
  /** Plain-language next step. Never states eligibility as guaranteed. */
  howToStart: string;
  url: string;
  coverage: "citywide" | "borough";
  boroughs?: Borough[];
  provider: ProviderId;
  providerLabel: string;
  verification: VerificationStatus;
  verifiedOn: string | null;
  /** Concerns this listing directly addresses; for other matching concerns it is broader support. */
  directFor: CategoryId[];
  /** Who a program is generally for, from curated data. LivedCare never checks or claims eligibility. */
  eligibilityNote: string | null;
}

export type Borough = "Manhattan" | "Bronx" | "Brooklyn" | "Queens" | "Staten Island";

export interface ResourceQuery {
  categories: CategoryId[];
  zip: string;
  borough: Borough | null;
}

export interface ResourceProvider {
  id: ProviderId;
  name: string;
  isEnabled(): boolean;
  search(query: ResourceQuery): Promise<Resource[]>;
}

export interface FallbackInfo {
  id: string;
  title: string;
  heading: string;
  body: string;
  url: string;
  urlLabel: string;
  sourceLabel: string;
}

export interface ResourceSearchResult {
  /** Catalog options for the patient's concerns (deterministic, see catalog.ts). */
  pathways: PathwayCard[];
  zipStatus: "nyc" | "outside_nyc";
  borough: Borough | null;
  resources: Resource[];
  /** Categories the patient has concerns about that we have no listings for. */
  uncoveredCategories: CategoryId[];
  providersUsed: { id: ProviderId; name: string; ok: boolean }[];
  /** Human navigation for this location (NYC311 in NYC, 211 elsewhere). */
  fallback: FallbackInfo;
  /** The national 211 site, also offered outside NYC. */
  secondaryFallback: FallbackInfo | null;
  containsSampleData: boolean;
}
