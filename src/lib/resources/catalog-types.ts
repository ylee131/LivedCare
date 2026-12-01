import type { CategoryId } from "../categories";

/** Who publishes the resource. Shown to patients in plain words (see SOURCE_LABEL). */
export type SourceKind = "government" | "public_health_system" | "transit_authority" | "nonprofit" | "service_provider";

/** What kind of help a card offers. Kept distinct so a fund never looks like a counselor, a loan, or a paid service. */
export type SupportKind =
  | "locator"
  | "booking"
  | "screener"
  | "person"
  | "counselor"
  | "enrollment"
  | "application"
  | "info"
  | "legal"
  | "directory"
  | "fund"
  | "ride"
  | "paid"
  | "trip_info"
  | "loan"
  | "phone_access"
  | "rights"
  | "city_services";

/** One maintained catalog record. Every patient-facing field is fixed text — never model output. */
export interface CatalogEntry {
  id: string;
  name: string;
  operator: string;
  /** The research catalog's source type, kept as reviewed. */
  sourceType: string;
  sourceKind: SourceKind;
  /** For government sources: which level of government. */
  jurisdiction: "nyc" | "nys" | "federal" | null;
  /** The research catalog's conceptual tags, kept as reviewed. */
  catalogTags: string[];
  /** Those tags mapped onto the app's concern categories. */
  categories: CategoryId[];
  catalogSupportType: string;
  kind: SupportKind;
  /** Patient-friendly goal, used as the card heading. */
  goal: string;
  description: string;
  actionLabel: string;
  eligibilityNote: string;
  /** Prerequisite LivedCare can't confirm, shown as "If …". Never presented as a match. */
  condition: string | null;
  url: string;
  coverage: { scope: string; matching: string };
  routing: { suggestWhen: string | null; doNotInfer: string | null; tier: string | null; recommendedFirstBatch: boolean };
  evidence: {
    sourceUrls: string[];
    /** Public source review date (not a human/provider verification). */
    sourceReviewedOn: string;
    reviewMethod: string;
    reviewNotes: string;
    implementationNotes: string[];
    /** Set only after a person has confirmed the entry with its provider. */
    humanVerifiedOn: string | null;
    serviceAvailabilityChecked: boolean;
    patientEligibilityAssessed: boolean;
  };
  /** Inactive entries are kept in the catalog but never shown. */
  status: "active" | "inactive";
  inactiveReason: string | null;
  /** Earlier LivedCare listings this record replaces (merged, not duplicated). */
  mergedFrom: string[];
}

/** What the browser receives for one card. */
export interface PathwayCard {
  id: string;
  /** The concern this card is shown under. */
  need: CategoryId;
  /** "primary" = first screen (max 3 per concern); "more" = behind "More options". */
  placement: "primary" | "more";
  goal: string;
  name: string;
  operator: string;
  kind: SupportKind;
  kindLabel: string;
  description: string;
  condition: string | null;
  actionLabel: string;
  url: string;
  eligibilityNote: string;
  sourceKind: SourceKind;
  sourceLabel: string;
  /** A reviewed source page on an approved host. */
  sourceUrl: string;
  sourceReviewedOn: string;
  humanVerifiedOn: string | null;
}
