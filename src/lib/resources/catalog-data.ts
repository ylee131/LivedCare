/**
 * LivedCare NYC resource catalog — maintained data.
 *
 * Imported from "LivedCare NYC Resource Catalog" (schema 1.0, prepared 2026-12-01).
 * Source information was reviewed from public pages on that date. It was NOT
 * checked by phone or with the provider, and nobody's eligibility was assessed.
 * `humanVerifiedOn` stays null until a person confirms an entry with its provider.
 *
 * Every patient-facing field here is fixed text. The AI never writes or edits it.
 * Which entries are shown, and when, is decided in `catalog.ts` (PLAN).
 */
import type { CatalogEntry } from "./catalog-types";

export const APPROVED_HOSTS = [
  "access.nyc.gov",
  "adaptcommunitynetwork.org",
  "communityhealthadvocates.org",
  "finder.nyc.gov",
  "housingcourtanswers.org",
  "icannys.org",
  "member.emedny.org",
  "nyccrr.org",
  "nyrelay.com",
  "nystateofhealth.ny.gov",
  "paidfamilyleave.ny.gov",
  "portal.311.nyc.gov",
  "totalassist.org",
  "www.211.org",
  "www.211newyork.org",
  "www.cancer.org",
  "www.cidny.org",
  "www.cityharvest.org",
  "www.foodbanknyc.org",
  "www.foodhelpline.org",
  "www.glwd.org",
  "www.health.ny.gov",
  "www.healthwellfoundation.org",
  "www.lifelinesupport.org",
  "www.medicare.gov",
  "www.mta.info",
  "www.needymeds.org",
  "www.nyc.gov",
  "www.nyccare.nyc",
  "www.nychealthandhospitals.org",
  "www.patientadvocate.org",
  "www.plentiful.org"
] as const;

export const CATALOG: CatalogEntry[] = [
  {
    "id": "nyc-food-help",
    "name": "Food Help NYC",
    "operator": "NYC Human Resources Administration",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "food_diet"
    ],
    "categories": [
      "food_diet"
    ],
    "catalogSupportType": "external_locator",
    "kind": "locator",
    "goal": "Find free food",
    "description": "Find food pantries and soup kitchens using the City's food map.",
    "actionLabel": "Find free food locations",
    "eligibilityNote": "Hours, food supplies, and location rules can change; check with the location before going.",
    "condition": null,
    "url": "https://finder.nyc.gov/foodhelp/",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient wants food or grocery support; no income or insurance assumption.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "core",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://finder.nyc.gov/foodhelp/",
        "https://access.nyc.gov/programs/emergency-food-assistance/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "ACCESS NYC's current Community Food Connection page reviewed and links the Food Help NYC map. Map interaction and individual sites not tested.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "pathway:food-help-nyc"
    ]
  },
  {
    "id": "nyc-access-screening",
    "name": "ACCESS NYC benefits screening",
    "operator": "NYC Mayor's Office for Economic Opportunity",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "food_diet",
      "housing",
      "childcare_caregiving",
      "insurance",
      "other"
    ],
    "categories": [
      "food_diet",
      "housing",
      "caregiving",
      "insurance",
      "other"
    ],
    "catalogSupportType": "external_screener",
    "kind": "screener",
    "goal": "Explore benefits",
    "description": "Answer questions on the City's website to find benefits you may want to apply for.",
    "actionLabel": "Explore possible benefits",
    "eligibilityNote": "Screening is not an application or an eligibility decision. Each administering agency decides after application.",
    "condition": null,
    "url": "https://access.nyc.gov/eligibility/",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Benefits or affordability support requested; broad support after more directly relevant pathways.",
      "doNotInfer": "A screener result is not an eligibility decision; do not collect or auto-send identity, income or immigration information from LivedCare.",
      "tier": "core",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://access.nyc.gov/eligibility/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official page content reviewed; no screener submission.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "pathway:access-nyc-screener",
      "curated:access-nyc"
    ]
  },
  {
    "id": "hra-partner-help",
    "name": "HRA Find a Partner Organization",
    "operator": "NYC Human Resources Administration",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "food_diet",
      "housing",
      "childcare_caregiving",
      "insurance",
      "other"
    ],
    "categories": [
      "food_diet",
      "housing",
      "caregiving",
      "insurance",
      "other"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "person",
    "goal": "Get help applying",
    "description": "Find a community organization that can help with benefits screening, applications, or documents.",
    "actionLabel": "Find application help",
    "eligibilityNote": "Services and hours vary. Contact the organization first; some require appointments.",
    "condition": null,
    "url": "https://www.nyc.gov/site/hra/partners/find-a-partner-organization.page",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient wants a person or help applying, understanding requirements, or submitting documents.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "core",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/hra/partners/find-a-partner-organization.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official page content and available filter labels reviewed; individual partner availability not checked.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "pathway:hra-partner-organizations"
    ]
  },
  {
    "id": "ny-social-care-networks",
    "name": "Social Care Networks",
    "operator": "New York State Department of Health; regional Social Care Networks",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nys",
    "catalogTags": [
      "food_diet",
      "housing",
      "transportation",
      "accessibility",
      "support_at_home"
    ],
    "categories": [
      "food_diet",
      "housing",
      "transportation",
      "accessibility",
      "support_at_home"
    ],
    "catalogSupportType": "screening_and_navigation",
    "kind": "person",
    "goal": "Explore Medicaid social support",
    "description": "If you have Medicaid, a Social Care Network can screen for social needs and help connect you with support.",
    "actionLabel": "Learn about Social Care Networks",
    "eligibilityNote": "Additional temporary services depend on assessment, Medicaid Managed Care enrollment and qualifying health conditions. Social-care transportation is not transportation to medical appointments.",
    "condition": "If you have Medicaid",
    "url": "https://www.nyc.gov/site/hra/help/social-care-network.page",
    "coverage": {
      "scope": "New York State; NYC page routes by borough",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient has a relevant social need and voluntarily states Medicaid coverage, or explicitly chooses to explore Medicaid support; never infer need from coverage.",
      "doNotInfer": "Medicaid enrollment does not itself establish social need or Enhanced Services eligibility. The listed SCN transportation is for social care, not medical appointments.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/hra/help/social-care-network.page",
        "https://www.health.ny.gov/health_care/medicaid/redesign/sdh/scn/members.htm"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "NYC official page reviewed; NYSDOH indexed official content reviewed, direct fetch returned 403.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "pathway:medicaid-social-care-network"
    ]
  },
  {
    "id": "nyc-snap",
    "name": "SNAP through ACCESS HRA",
    "operator": "NYC Human Resources Administration",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "food_diet"
    ],
    "categories": [
      "food_diet"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Help paying for groceries",
    "description": "Learn how to apply for SNAP grocery benefits, complete an interview, and submit documents.",
    "actionLabel": "See how to apply for SNAP",
    "eligibilityNote": "HRA decides eligibility after application. Applying does not provide immediate food; pair with a food locator for current food needs.",
    "condition": null,
    "url": "https://www.nyc.gov/main/services/snap-benefits",
    "coverage": {
      "scope": "NYC application route",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient expresses grocery affordability or food-access concern or asks about SNAP.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/main/services/snap-benefits"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official guide reviewed; no application submitted.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "foodbank-nyc-locator",
    "name": "Food Bank For NYC food finder",
    "operator": "Food Bank For NYC",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "food_diet"
    ],
    "categories": [
      "food_diet"
    ],
    "catalogSupportType": "external_locator",
    "kind": "locator",
    "goal": "Find free groceries or meals",
    "description": "Search Food Bank's network for groceries, prepared meals, and SNAP assistance.",
    "actionLabel": "Search food locations",
    "eligibilityNote": "Hours and services differ by site. Food is subject to available supplies.",
    "condition": null,
    "url": "https://www.foodbanknyc.org/find-food/",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Alternative food locator or patient wants meal rather than grocery support. Avoid displaying multiple nearly identical locators as top cards.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "expanded",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.foodbanknyc.org/find-food/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Provider page content reviewed; embedded map and individual site stock not tested.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "cityharvest-foodmap",
    "name": "City Harvest Food Map",
    "operator": "City Harvest",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "food_diet"
    ],
    "categories": [
      "food_diet"
    ],
    "catalogSupportType": "external_locator",
    "kind": "locator",
    "goal": "Find free food",
    "description": "Find pantries, soup kitchens, community fridges, and City Harvest distribution locations.",
    "actionLabel": "Open the food map",
    "eligibilityNote": "Hours and services can change. Some distribution sites have local residency requirements; confirm on the provider's site.",
    "condition": null,
    "url": "https://www.cityharvest.org/food-map/",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Alternative food locator or a request to explore distributions. Do not assume every location is open or accepts every visitor.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "expanded",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.cityharvest.org/food-map/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Provider page content reviewed; embedded map and individual distributions not tested.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "glwd-meals",
    "name": "God's Love We Deliver",
    "operator": "God's Love We Deliver",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "food_diet",
      "support_at_home",
      "accessibility"
    ],
    "categories": [
      "food_diet",
      "support_at_home",
      "accessibility"
    ],
    "catalogSupportType": "service_intake_information",
    "kind": "info",
    "goal": "Meals when illness makes cooking difficult",
    "description": "Ask about home-delivered meals when a serious illness makes shopping or preparing food difficult.",
    "actionLabel": "Ask about meal eligibility",
    "eligibilityNote": "Individual service requires serious illness, daily-activity limitations, and medical verification. The program reviews each application; diagnosis alone does not establish eligibility.",
    "condition": null,
    "url": "https://www.glwd.org/get-meals/faqs/",
    "coverage": {
      "scope": "NYC; other delivery areas depend on program or health-plan arrangement",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient describes illness-related difficulty shopping or cooking, or explicitly asks about medically tailored meals; do not trigger from diabetes diagnosis alone.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone. Follow the conditional trigger; do not promote solely from a broad food category.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.glwd.org/get-meals/faqs/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Provider FAQ reviewed; service area, application and delivery availability must be confirmed with provider.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Needs a serious illness that makes shopping or cooking hard, plus medical verification. LivedCare can't confirm this and won't promote it from a food concern alone.",
    "mergedFrom": []
  },
  {
    "id": "nyc-aging-meals",
    "name": "NYC Aging home-delivered meals",
    "operator": "NYC Department for the Aging and contracted case-management agencies",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "food_diet",
      "support_at_home",
      "accessibility"
    ],
    "categories": [
      "food_diet",
      "support_at_home",
      "accessibility"
    ],
    "catalogSupportType": "service_intake_information",
    "kind": "info",
    "goal": "Meals at home for older adults",
    "description": "Ask a local case-management agency about meal delivery if an older adult cannot prepare meals or attend a meal program.",
    "actionLabel": "Learn how to request meals",
    "eligibilityNote": "For eligible adults age 60 or older; case-manager assessment is required. Existing home-care arrangements can affect eligibility.",
    "condition": null,
    "url": "https://portal.311.nyc.gov/article/?kanumber=KA-02252",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Age60+ voluntarily provided plus meal preparation/access limitations, or user explicitly chooses older-adult meal support.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone. Follow the conditional trigger; do not promote solely from a broad food category.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://portal.311.nyc.gov/article/?kanumber=KA-02252"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "NYC311 official content reviewed; individual agency intake not tested.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "For adults 60 or older. LivedCare doesn't ask for age.",
    "mergedFrom": []
  },
  {
    "id": "ny-wic",
    "name": "New York WIC",
    "operator": "New York State Department of Health and local WIC agencies",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nys",
    "catalogTags": [
      "food_diet",
      "childcare_caregiving"
    ],
    "categories": [
      "food_diet",
      "caregiving"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Food support for pregnancy and young children",
    "description": "Explore food benefits and nutrition support during pregnancy, after birth, or for children under five.",
    "actionLabel": "Learn how to apply for WIC",
    "eligibilityNote": "Life-stage, residency, income and program assessment requirements apply. A local WIC office determines eligibility.",
    "condition": null,
    "url": "https://access.nyc.gov/programs/women-infants-and-children-wic/",
    "coverage": {
      "scope": "New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Pregnancy/postpartum or child-under5 context voluntarily provided plus food interest, or user chooses this pathway. Never infer pregnancy or parenthood.",
      "doNotInfer": "Do not infer pregnancy, a child's age, nutrition risk, income or eligibility from a food/childcare concern.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://access.nyc.gov/programs/women-infants-and-children-wic/",
        "https://www.health.ny.gov/prevention/nutrition/wic/eligibility.htm"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "ACCESS NYC official page reviewed; NYSDOH indexed official text reviewed.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Depends on pregnancy or a child under five. LivedCare never infers these.",
    "mergedFrom": []
  },
  {
    "id": "nyc-health-bucks",
    "name": "Health Bucks",
    "operator": "NYC Department of Health and Mental Hygiene",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "food_diet"
    ],
    "categories": [
      "food_diet"
    ],
    "catalogSupportType": "benefit_information",
    "kind": "info",
    "goal": "Stretch SNAP for produce",
    "description": "Learn about extra fruit-and-vegetable purchasing support when using SNAP at participating NYC farmers markets.",
    "actionLabel": "See how Health Bucks works",
    "eligibilityNote": "The SNAP incentive requires spending SNAP benefits at an EBT-accepting market. Market schedules change; the separate organizational coupon application has its own season.",
    "condition": null,
    "url": "https://www.nyc.gov/site/doh/health/health-topics/health-bucks.page",
    "coverage": {
      "scope": "NYC participating farmers markets and farm stands",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient states SNAP participation and wants produce affordability support, or chooses SNAP-related help. Not a substitute for urgent food access.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone. Follow the conditional trigger; do not promote solely from a broad food category.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/doh/health/health-topics/health-bucks.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official page reviewed; individual market opening hours not checked.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Needs the patient to say they use SNAP. LivedCare doesn't detect that today.",
    "mergedFrom": []
  },
  {
    "id": "nyc-homebase",
    "name": "Homebase",
    "operator": "NYC Human Resources Administration and community providers",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "housing"
    ],
    "categories": [
      "housing"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "person",
    "goal": "Prevent losing housing",
    "description": "Connect with a local team that helps people at risk of homelessness explore ways to remain housed.",
    "actionLabel": "Find my Homebase office",
    "eligibilityNote": "Eligibility is assessed, including income and risk of entering shelter. Call the office serving your ZIP code before visiting.",
    "condition": null,
    "url": "https://www.nyc.gov/site/hra/help/homebase.page",
    "coverage": {
      "scope": "NYC; local provider depends on current ZIP code",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient mentions housing instability, rent arrears, or risk of eviction; not a general apartment-search recommendation.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/hra/help/homebase.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official page reviewed; office appointment availability not checked.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "nyc-tenant-legal",
    "name": "NYC tenant legal services / Tenant Helpline",
    "operator": "NYC HRA Office of Civil Justice and nonprofit legal services partners",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "housing"
    ],
    "categories": [
      "housing"
    ],
    "catalogSupportType": "legal_navigation",
    "kind": "legal",
    "goal": "Get help with eviction or housing problems",
    "description": "Learn how to reach tenant support and free legal-service providers for eviction or serious housing problems.",
    "actionLabel": "Find tenant legal help",
    "eligibilityNote": "The legal-service provider determines the type of help available. LivedCare does not provide legal advice or guarantee representation.",
    "condition": null,
    "url": "https://www.nyc.gov/site/hra/help/legal-services-for-tenants.page",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Eviction, Housing Court, illegal lockout, or serious unresolved housing problems described; show contact pathway instead of interpreting legal rights.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "core",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/hra/help/legal-services-for-tenants.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official page reviewed; no legal intake or representation availability checked.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "hra-emergency-assistance",
    "name": "HRA Emergency Assistance / One Shot Deal",
    "operator": "NYC Human Resources Administration",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "housing",
      "other"
    ],
    "categories": [
      "housing",
      "other"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Ask about emergency bill assistance",
    "description": "Explore emergency cash assistance when unpaid rent, a utility shutoff, or another financial emergency threatens your household.",
    "actionLabel": "Learn about emergency assistance",
    "eligibilityNote": "HRA decides case by case. Some or all assistance may need to be repaid; an interview and documentation are required.",
    "condition": null,
    "url": "https://access.nyc.gov/programs/one-shot-deal/",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "User reports housing/utility emergency or asks about emergency bills; not ordinary medication-cost matching.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "core",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://access.nyc.gov/programs/one-shot-deal/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official page reviewed; application not submitted.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "ny-heap",
    "name": "Home Energy Assistance Program (HEAP)",
    "operator": "NYC HRA / NYS Office of Temporary and Disability Assistance",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "housing"
    ],
    "categories": [
      "housing"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Help with heat and energy costs",
    "description": "Check which heating or cooling assistance programs are open and how to apply.",
    "actionLabel": "Check current HEAP options",
    "eligibilityNote": "Income and household requirements apply. Each HEAP component has separate opening dates, rules and funding; do not promise availability.",
    "condition": null,
    "url": "https://access.nyc.gov/programs/home-energy-assistance-program-heap/",
    "coverage": {
      "scope": "NYC application route; statewide program",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Heating/cooling affordability or utility-shutoff concern; do not infer utility needs from a housing topic alone.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://access.nyc.gov/programs/home-energy-assistance-program-heap/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official page reviewed on 2026-12-01. Regular2026-27 page says open Nov2; Emergency says opens Jan4 2027; cooling closed. Keep dates out of static patient copy and recheck.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "housing-court-answers",
    "name": "Housing Court Answers",
    "operator": "Housing Court Answers",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "housing"
    ],
    "categories": [
      "housing"
    ],
    "catalogSupportType": "legal_navigation",
    "kind": "legal",
    "goal": "Talk through a Housing Court problem",
    "description": "Get information about Housing Court procedures and referrals to housing or legal-service organizations.",
    "actionLabel": "Contact Housing Court Answers",
    "eligibilityNote": "Provides information and referrals, not direct money for back rent; legal representation is not guaranteed.",
    "condition": null,
    "url": "https://housingcourtanswers.org/contact-us/",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "User describes a court/landlord dispute and wants practical navigation or a person to contact.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "expanded",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://housingcourtanswers.org/contact-us/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Provider contact page reviewed; telephone service not tested.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "plentiful-reservations",
    "name": "Plentiful",
    "operator": "Plentiful",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "food_diet"
    ],
    "categories": [
      "food_diet"
    ],
    "catalogSupportType": "external_locator_and_booking",
    "kind": "booking",
    "goal": "Plan a pantry visit",
    "description": "Find participating food pantries and reserve a pickup time when slots are available.",
    "actionLabel": "Find pantries and pickup times",
    "eligibilityNote": "Reservation options depend on the pantry and available slots. Each location has its own rules; a listing does not guarantee food or a reserved time.",
    "condition": null,
    "url": "https://www.plentiful.org/neighbors-landing",
    "coverage": {
      "scope": "NYC and other participating service areas; app used here for NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient wants food support and would benefit from planning pickup around work, travel, or caregiving, or explicitly chooses reservations. Do not infer these barriers from identity.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://www.plentiful.org/neighbors-landing",
        "https://www.cityharvest.org/food-map/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official neighbor landing page reviewed, including reservation condition. No account created or reservation attempted; workflow may require profile/contact details on provider site.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "lemontree-food-navigation",
    "name": "Lemontree",
    "operator": "Lemontree",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "food_diet"
    ],
    "categories": [
      "food_diet"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "person",
    "goal": "Get personal help finding food",
    "description": "Connect with a food-support team by text or WhatsApp for help finding pantries, meals, or SNAP information.",
    "actionLabel": "Get help finding food",
    "eligibilityNote": "Navigation is free; food providers and benefits programs have their own requirements. Text/data charges may apply. It is not a delivery service or a benefits approval service.",
    "condition": null,
    "url": "https://www.foodhelpline.org/regions/new_york_city",
    "coverage": {
      "scope": "NYC page; service also operates in other listed regions",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient wants a person to help navigate food options, is unsure which pantry fits, or needs follow-up options after a food resource does not work.",
      "doNotInfer": "Do not infer eligibility, enrollment, availability or a specific unmet need from a category label alone.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://www.foodhelpline.org/regions/new_york_city",
        "https://www.foodhelpline.org/faqs",
        "https://www.foodhelpline.org/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Provider NYC page and FAQ reviewed. Page advertises real-person text/WhatsApp help10am-6pm daily, reminders and further searches; no message sent or response time tested.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "cha-coverage-and-bills",
    "name": "Community Health Advocates",
    "operator": "Community Service Society of New York",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "insurance",
      "medication_cost"
    ],
    "categories": [
      "insurance",
      "medication_cost"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "counselor",
    "goal": "Talk to someone about coverage or bills",
    "description": "Get free, confidential help understanding coverage, resolving medical bills, or challenging an insurance denial.",
    "actionLabel": "Find an advocate",
    "eligibilityNote": "Assistance is available to New Yorkers with or without insurance. An advocate can review your situation; a bill reduction or appeal outcome is not guaranteed.",
    "condition": null,
    "url": "https://communityhealthadvocates.org/contact-us/",
    "coverage": {
      "scope": "New York State, including NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient wants help using insurance, resolving a coverage denial, understanding a bill, or finding affordable care.",
      "doNotInfer": "Do not assume the patient is uninsured, undocumented, eligible for a benefit, or that an appeal will succeed.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://www.cssny.org/programs/entry/community-health-advocates",
        "https://communityhealthadvocates.org/contact-us/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official provider page content retrieved",
      "implementationNotes": [
        "Strong first-choice human navigation pathway; provider page includes ZIP-based advocate lookup and helpline. Service eligibility is not a promise of payment.",
        "Opened and content retrieved"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "nysoh-enrollment-assistor",
    "name": "NY State of Health — Find Local Help",
    "operator": "New York State Department of Health",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nys",
    "catalogTags": [
      "insurance"
    ],
    "categories": [
      "insurance"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "enrollment",
    "goal": "Get help finding or renewing coverage",
    "description": "Find a certified helper who can explain health insurance choices and help with an application or renewal.",
    "actionLabel": "Find an enrollment helper",
    "eligibilityNote": "Enrollment help is free. Eligibility and enrollment timing depend on the program and your circumstances.",
    "condition": null,
    "url": "https://nystateofhealth.ny.gov/agent/hx_brokerSearch",
    "coverage": {
      "scope": "New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient asks about obtaining, renewing, or understanding coverage options.",
      "doNotInfer": "Medication cost alone does not establish lack of insurance. Do not select or recommend a specific insurance plan.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://nystateofhealth.ny.gov/agent/hx_brokerSearch",
        "https://nystateofhealth.ny.gov/agent/assistors?lang=en"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government page content retrieved",
      "implementationNotes": [
        "External search supports ZIP, county, language and helper type; choose Assistor/Navigator framing. LivedCare should not forward patient text to this page.",
        "Opened and content retrieved"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "curated:ny-state-of-health"
    ]
  },
  {
    "id": "nyc-health-enrollment-counselors",
    "name": "NYC Health enrollment counselors",
    "operator": "NYC Department of Health and Mental Hygiene",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "insurance"
    ],
    "categories": [
      "insurance"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "enrollment",
    "goal": "Talk with a local enrollment counselor",
    "description": "Get free help exploring insurance and affordable care, enrolling, or renewing your coverage.",
    "actionLabel": "Find a NYC counselor",
    "eligibilityNote": "Counselors help people explore options regardless of immigration status; each coverage or care program has its own rules.",
    "condition": null,
    "url": "https://www.nyc.gov/site/doh/health/health-topics/health-insurance.page",
    "coverage": {
      "scope": "Five NYC boroughs",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "NYC patient wants an in-person or telephone enrollment helper; useful alternative to the statewide directory.",
      "doNotInfer": "Do not infer immigration status, eligibility, or that all visits or prescriptions will be free.",
      "tier": "core_alternative",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/doh/health/health-topics/health-insurance.page",
        "https://www.nyc.gov/site/doh/health/health-topics/aged-blind-disabled.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government page content retrieved",
      "implementationNotes": [
        "Includes local counselor locations and separate facilitated-enrollment route for age 65+, blind or disabled people. Avoid showing redundantly beside NYSOH as two unrelated benefits.",
        "Opened and content retrieved"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "nyc-care",
    "name": "NYC Care",
    "operator": "NYC Health + Hospitals",
    "sourceType": "public_health_system",
    "sourceKind": "public_health_system",
    "jurisdiction": null,
    "catalogTags": [
      "insurance",
      "medication_cost"
    ],
    "categories": [
      "insurance",
      "medication_cost"
    ],
    "catalogSupportType": "enrollment_information",
    "kind": "enrollment",
    "goal": "Explore care if insurance is unavailable or unaffordable",
    "description": "Learn about low-cost care and prescription access through NYC Health + Hospitals for eligible NYC residents.",
    "actionLabel": "Learn how to enroll",
    "eligibilityNote": "NYC Care is a healthcare access program, not insurance. Enrollment screening is required; services are through NYC Health + Hospitals.",
    "condition": null,
    "url": "https://www.nyccare.nyc/enroll/",
    "coverage": {
      "scope": "Five NYC boroughs; NYC Health + Hospitals services",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient raises lack of coverage or inability to afford coverage, or chooses to explore care access without insurance.",
      "doNotInfer": "Do not label it as a prescription copay grant for any pharmacy, automatic coverage, or payment for care from unrelated providers.",
      "tier": "core_conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyccare.nyc/about/",
        "https://www.nyccare.nyc/enroll/",
        "https://www.nyccare.nyc/your-health-care-services/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program pages retrieved",
      "implementationNotes": [
        "Use separate conditional pathway, not universal answer to every medication-cost concern.",
        "Opened and content retrieved"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "curated:nyc-care"
    ]
  },
  {
    "id": "hh-financial-assistance",
    "name": "NYC Health + Hospitals financial assistance",
    "operator": "NYC Health + Hospitals",
    "sourceType": "public_health_system",
    "sourceKind": "public_health_system",
    "jurisdiction": null,
    "catalogTags": [
      "insurance",
      "medication_cost"
    ],
    "categories": [
      "insurance",
      "medication_cost"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "counselor",
    "goal": "Ask the health system about payment help",
    "description": "Speak with a financial counselor about insurance options and financial assistance for NYC Health + Hospitals care.",
    "actionLabel": "Explore payment assistance",
    "eligibilityNote": "This route concerns NYC Health + Hospitals services. Counselors determine available options based on your circumstances.",
    "condition": null,
    "url": "https://www.nychealthandhospitals.org/financial-assistance/",
    "coverage": {
      "scope": "NYC Health + Hospitals; Options also serves certain visitors and nearby-county patients",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient receives or is seeking H+H care and reports affordability or medical-bill concerns.",
      "doNotInfer": "Do not present it as assistance paying bills from any NYC hospital or as universally free care.",
      "tier": "core_conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nychealthandhospitals.org/financial-assistance/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official health system page content retrieved",
      "implementationNotes": [
        "Consolidate with NYC Care when appropriate instead of presenting duplicate cards; Options is one potential program.",
        "Opened and content retrieved"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Only for NYC Health + Hospitals care, which LivedCare doesn't know. Consolidated with NYC Care (catalog note).",
    "mergedFrom": []
  },
  {
    "id": "nyrx-member-resources",
    "name": "NYRx pharmacy and medical-equipment supplier finder",
    "operator": "New York State Medicaid / eMedNY",
    "sourceType": "government_program",
    "sourceKind": "government",
    "jurisdiction": "nys",
    "catalogTags": [
      "pharmacy_access",
      "insurance",
      "medication_cost",
      "equipment_supplies"
    ],
    "categories": [
      "pharmacy_access",
      "insurance",
      "medication_cost",
      "equipment_cost"
    ],
    "catalogSupportType": "external_locator",
    "kind": "locator",
    "goal": "Find a pharmacy and understand NYRx benefits",
    "description": "Find a pharmacy or medical-equipment supplier that participates in NYRx.",
    "actionLabel": "Find a pharmacy or supplier",
    "eligibilityNote": "For people whose pharmacy benefit is through NYRx. Coverage, authorization and participating pharmacy rules vary.",
    "condition": "If your pharmacy benefit is through Medicaid (NYRx)",
    "url": "https://member.emedny.org/pharmacy/search-locations",
    "coverage": {
      "scope": "New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient explicitly reports NYRx/Medicaid pharmacy coverage and a relevant pharmacy-access or coverage question, or chooses to explore this conditional option.",
      "doNotInfer": "Do not assume all Medicaid members have identical pharmacy benefits, that every drug or cuff is covered, or that insurance type means financial hardship.",
      "tier": "core_conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://member.emedny.org/pharmacy/search-locations",
        "https://member.emedny.org/pharmacy/supplies",
        "https://www.health.ny.gov/health_care/medicaid/redesign/mrt2/pharmacy_transition/repository/docs/nyrx_member_tools_guide.pdf"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official indexed finder and supplies content reviewed, with official NYSDOH member-tools guide corroboration. Interactive results, inventory and delivery were not tested.",
      "implementationNotes": [
        "Participating location does not establish coverage, stock, delivery, or suitability of a specific medicine/device. A pharmacist or care team should help with coverage or authorization questions."
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "needymeds-pap",
    "name": "NeedyMeds prescription assistance directory",
    "operator": "NeedyMeds",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "medication_cost"
    ],
    "categories": [
      "medication_cost"
    ],
    "catalogSupportType": "external_directory",
    "kind": "directory",
    "goal": "Look for help paying for a specific medicine",
    "description": "Search by medicine name for patient assistance programs and review the program's requirements.",
    "actionLabel": "Look up medicine assistance",
    "eligibilityNote": "NeedyMeds is a directory, not the funder. Programs set their own income, insurance, medicine and application rules.",
    "condition": null,
    "url": "https://www.needymeds.org/pap",
    "coverage": {
      "scope": "United States; individual program rules vary",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient reports medication cost concerns or chooses assistance-program exploration.",
      "doNotInfer": "Do not guarantee a listed drug is free, that an assistance program is open, or that coupons can be combined with insurance.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://needymeds.org/",
        "https://www.needymeds.org/pap"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official nonprofit indexed page content retrieved; direct PAP open returned no readable text",
      "implementationNotes": [
        "Prefer PAP lookup over promotional discount-card claims. Confirm details with the listed program. No need to collect medication or identity information in LivedCare for this external lookup.",
        "Opened but interactive search not exercised"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "nyc-hiicap",
    "name": "HIICAP Medicare counseling",
    "operator": "NYC Aging",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "insurance",
      "medication_cost"
    ],
    "categories": [
      "insurance",
      "medication_cost"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "counselor",
    "goal": "Talk to a Medicare counselor",
    "description": "Get free, confidential help understanding Medicare and possible help with prescription or coverage costs.",
    "actionLabel": "Find Medicare counseling",
    "eligibilityNote": "For Medicare beneficiaries and their families. Counselors explain options; the service itself does not pay medical bills.",
    "condition": "If you have Medicare",
    "url": "https://www.nyc.gov/site/dfta/services/health-insurance-assistance.page",
    "coverage": {
      "scope": "New York City",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient states Medicare coverage or asks Medicare-related questions and wants navigation or cost assistance.",
      "doNotInfer": "Do not infer Medicare enrollment solely from age or disability, and do not claim a particular plan is best.",
      "tier": "core_conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/dfta/services/health-insurance-assistance.page",
        "https://portal.311.nyc.gov/article/?kanumber=KA-02439"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government page content retrieved",
      "implementationNotes": [
        "One human-first card can group Extra Help, EPIC and MSP as options for counselor review to avoid overwhelming users.",
        "Opened and content retrieved"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "medicare-extra-help",
    "name": "Medicare Extra Help",
    "operator": "Centers for Medicare & Medicaid Services / Social Security Administration",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "federal",
    "catalogTags": [
      "medication_cost",
      "insurance"
    ],
    "categories": [
      "medication_cost",
      "insurance"
    ],
    "catalogSupportType": "benefit_information",
    "kind": "info",
    "goal": "Explore help with Medicare drug costs",
    "description": "Learn about help paying Medicare Part D premiums and prescription costs, and how to apply.",
    "actionLabel": "Learn about Extra Help",
    "eligibilityNote": "For qualifying people with Medicare drug coverage; income and resource rules apply. Some qualify automatically and others must apply.",
    "condition": null,
    "url": "https://www.medicare.gov/basics/costs/help/drug-costs",
    "coverage": {
      "scope": "United States, including New York; federal territorial exclusions apply",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient has Medicare-related medication affordability concern or chooses conditional Medicare-cost support.",
      "doNotInfer": "Do not assume qualification from Medicare enrollment, age, or a low-confidence response.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.medicare.gov/basics/costs/help/drug-costs"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government page content retrieved",
      "implementationNotes": [
        "Do not hardcode annually changing income, asset or copay thresholds. Page links to SSA application and SHIP counseling.",
        "Opened and content retrieved"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Grouped under HIICAP Medicare counseling to avoid crowding (catalog note). Needs Medicare status.",
    "mergedFrom": []
  },
  {
    "id": "ny-epic",
    "name": "New York EPIC",
    "operator": "New York State Department of Health",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nys",
    "catalogTags": [
      "medication_cost"
    ],
    "categories": [
      "medication_cost"
    ],
    "catalogSupportType": "benefit_information",
    "kind": "info",
    "goal": "Explore prescription help for older New Yorkers",
    "description": "Learn about New York's program that helps eligible older adults with Medicare Part D drug costs.",
    "actionLabel": "Review EPIC requirements",
    "eligibilityNote": "For NY residents age 65 or older who meet income and Medicare Part D requirements and are not receiving full Medicaid benefits.",
    "condition": null,
    "url": "https://www.health.ny.gov/health_care/epic/",
    "coverage": {
      "scope": "New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient identifies age 65+ and Medicare-related cost concerns, or chooses this clearly conditional resource.",
      "doNotInfer": "Do not assume every older adult qualifies or that enrollment replaces Medicare Part D.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.health.ny.gov/health_care/epic/",
        "https://www.health.ny.gov/health_care/epic",
        "https://www.health.ny.gov/health_care/epic/eligibility"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government page content retrieved through search index; direct eligibility open blocked by 403",
      "implementationNotes": [
        "EPIC fee and deductible plans differ. Refer current income cutoffs and fees to official page; do not embed them.",
        "Search-index content checked; end-user flow not tested"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Grouped under HIICAP Medicare counseling. Needs age 65+ and Medicare Part D status.",
    "mergedFrom": []
  },
  {
    "id": "ny-medicare-savings-program",
    "name": "New York Medicare Savings Program",
    "operator": "New York State Department of Health",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nys",
    "catalogTags": [
      "insurance"
    ],
    "categories": [
      "insurance"
    ],
    "catalogSupportType": "benefit_information",
    "kind": "info",
    "goal": "Explore help with Medicare premiums",
    "description": "Learn about help paying Medicare premiums and, for some people, other Medicare costs.",
    "actionLabel": "Review Medicare cost help",
    "eligibilityNote": "Medicare and income rules apply; benefit levels differ. An enrollment counselor can help check current requirements.",
    "condition": null,
    "url": "https://www.health.ny.gov/health_care/medicaid/program/update/savingsprogram/",
    "coverage": {
      "scope": "New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient explicitly asks about Medicare premiums or coverage-related affordability.",
      "doNotInfer": "Do not treat the program as identical to full Medicaid or claim it pays every medical expense.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.health.ny.gov/health_care/medicaid/program/update/savingsprogram/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government page content retrieved through search index; direct open blocked by 403",
      "implementationNotes": [
        "HIICAP is preferred navigation route if user is unsure. Do not embed current income thresholds.",
        "Search-index content checked; end-user flow not tested"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Grouped under HIICAP Medicare counseling. Needs Medicare status.",
    "mergedFrom": []
  },
  {
    "id": "healthwell",
    "name": "HealthWell Foundation",
    "operator": "HealthWell Foundation",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "medication_cost",
      "insurance"
    ],
    "categories": [
      "medication_cost",
      "insurance"
    ],
    "catalogSupportType": "external_fund_directory",
    "kind": "fund",
    "goal": "Explore condition-specific financial assistance",
    "description": "Check whether a HealthWell fund may help with costs your insurance does not fully cover.",
    "actionLabel": "Explore HealthWell funds",
    "eligibilityNote": "Assistance depends on an eligible diagnosis, covered treatment, insurance, income and an open fund. Funding changes.",
    "condition": "If your costs are for a specific diagnosed condition",
    "url": "https://www.healthwellfoundation.org/patients/",
    "coverage": {
      "scope": "Patients receiving treatment in the United States",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient wants to explore condition-specific financial help for insured treatment costs.",
      "doNotInfer": "Do not claim a fund is open or a patient or medicine qualifies; do not infer a diagnosis from a drug alone.",
      "tier": "specialized",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.healthwellfoundation.org/patients/",
        "https://www.healthwellfoundation.org/eligibility/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official nonprofit page content retrieved",
      "implementationNotes": [
        "Keep as expandable specialized option; avoid showing it as guaranteed general medication assistance.",
        "Opened and content retrieved; no application submitted"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "paf-totalassist",
    "name": "TotalAssist",
    "operator": "Patient Advocate Foundation",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "medication_cost",
      "insurance"
    ],
    "categories": [
      "medication_cost",
      "insurance"
    ],
    "catalogSupportType": "external_fund_directory",
    "kind": "fund",
    "goal": "Explore condition-specific financial assistance",
    "description": "Search for funds that may help with eligible out-of-pocket healthcare costs.",
    "actionLabel": "Find a TotalAssist fund",
    "eligibilityNote": "Fund-specific treatment, insurance, income and residency rules apply. Funds may close; check the current status on the provider's site.",
    "condition": "If your costs are for a specific diagnosed condition",
    "url": "https://totalassist.org/funds/",
    "coverage": {
      "scope": "United States and U.S. territories, subject to fund rules",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient chooses to explore financial assistance tied to a known diagnosed condition or treatment.",
      "doNotInfer": "Do not invent fund availability, grant size, diagnosis eligibility or approval.",
      "tier": "specialized",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://totalassist.org/funds/",
        "https://totalassist.org/how-totalassist-helps-you/",
        "https://www.panfoundation.org/",
        "https://uniting.patientadvocate.org/healthcare-professionals/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program and merged organization content retrieved via search index; direct TotalAssist page blocked by 403",
      "implementationNotes": [
        "Replaces separate new-application links for PAN Foundation and PAF Co-Pay Relief after 2026 merger. New combined program launched July 1, 2026. Current model uses fund opening notifications, not legacy PAN waitlists.",
        "Search-index content checked; end-user application flow not tested"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "paf-case-management",
    "name": "Patient Advocate Foundation case management",
    "operator": "Patient Advocate Foundation",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "insurance",
      "medication_cost"
    ],
    "categories": [
      "insurance",
      "medication_cost"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "person",
    "goal": "Get help navigating costs and access during serious illness",
    "description": "Ask about free one-to-one support with coverage problems, treatment access, and financial barriers during serious illness.",
    "actionLabel": "Explore case-management help",
    "eligibilityNote": "Serious-condition, treatment-timing and U.S. citizenship/permanent-residency rules apply. The program limits new cases each day.",
    "condition": null,
    "url": "https://www.patientadvocate.org/connect-with-services/case-management-services-and-carelines/",
    "coverage": {
      "scope": "United States and U.S. territories, subject to program eligibility",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient reports a serious-condition access or financial problem and wants individual navigation; condition should be patient-provided.",
      "doNotInfer": "Do not infer disease severity, residency status or guaranteed acceptance. Case management is not the same as cash aid.",
      "tier": "specialized",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.patientadvocate.org/connect-with-services/case-management-services-and-carelines/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official nonprofit page content retrieved through search index; direct open blocked by 403",
      "implementationNotes": [
        "Provider states in/starting treatment within 60 days or completed within last 6 months; do not collect citizenship documentation in LivedCare.",
        "Search-index content checked; contact flow not tested"
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Needs a serious condition, treatment timing and residency status. LivedCare doesn't collect these.",
    "mergedFrom": []
  },
  {
    "id": "ny-medicaid-medical-transportation",
    "name": "New York Medicaid transportation (MAS)",
    "operator": "New York State Department of Health; transportation broker Medical Answering Services (MAS)",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nys",
    "catalogTags": [
      "transportation"
    ],
    "categories": [
      "transportation"
    ],
    "catalogSupportType": "ride_request_information",
    "kind": "ride",
    "goal": "Ask about rides to medical appointments",
    "description": "If you have Medicaid, MAS can help you check whether transportation to a covered medical appointment can be arranged.",
    "actionLabel": "Learn how to request a ride",
    "eligibilityNote": "Medicaid enrollment and trip approval are required. Contact MAS ahead of time; NYS advises at least 72 hours for routine appointments. Transport type is determined under program rules.",
    "condition": "If you have Medicaid",
    "url": "https://portal.311.nyc.gov/article/?kanumber=KA-01583",
    "coverage": {
      "scope": "New York State; NYC uses the Downstate contact center",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Getting to medical appointments is a concern; Medicaid-specific option must be phrased conditionally unless the patient voluntarily states enrollment.",
      "doNotInfer": "Do not infer Medicaid enrollment from ZIP, income worries or diagnosis. No guaranteed private car, same-day ride, or transport to pharmacies, grocery stores, gyms or schools.",
      "tier": "add-first",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://portal.311.nyc.gov/article/?kanumber=KA-01583",
        "https://healthweb-back.health.ny.gov/health_care/medicaid/members/medtrans_overview.htm",
        "https://healthweb-back.health.ny.gov/health_care/medicaid/members/faqs.htm"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "NYC311 and official NYS healthweb-back pages retrieved. Standard www.health.ny.gov overview returned 403 and MAS homepage returned 402 to this research tool; this does not establish that they fail in a normal browser. Action uses retrieved NYC311 handoff page.",
      "implementationNotes": [
        "NYC311 and official NYS healthweb-back pages retrieved. Standard www.health.ny.gov overview returned 403 and MAS homepage returned 402 to this research tool; this does not establish that they fail in a normal browser. Action uses retrieved NYC311 handoff page."
      ],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "curated:medicaid-transportation"
    ]
  },
  {
    "id": "mta-access-a-ride",
    "name": "MTA Access-A-Ride",
    "operator": "Metropolitan Transportation Authority",
    "sourceType": "public_transport_authority",
    "sourceKind": "transit_authority",
    "jurisdiction": null,
    "catalogTags": [
      "transportation",
      "accessibility"
    ],
    "categories": [
      "transportation",
      "accessibility"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Explore accessible transportation",
    "description": "Learn about shared rides for people whose disabilities prevent them from using buses or subways for some or all trips.",
    "actionLabel": "See how to apply",
    "eligibilityNote": "An application and assessment determine eligibility, which may be conditional or temporary. Regular trip fares apply.",
    "condition": null,
    "url": "https://www.mta.info/accessibility/access-a-ride/apply-or-recertify-for-access-a-ride",
    "coverage": {
      "scope": "Five NYC boroughs plus a three-quarter-mile corridor into nearby Nassau and Westchester",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "The patient describes difficulty using public transit because of a disability or asks to explore accessible transport.",
      "doNotInfer": "Lacking a car, attending PT, being older, or having a diagnosis alone does not establish Access-A-Ride eligibility. Do not promise immediate enrollment or a particular ride.",
      "tier": "add-first",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.mta.info/accessibility/access-a-ride",
        "https://www.mta.info/accessibility/access-a-ride/apply-or-recertify-for-access-a-ride"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "curated:access-a-ride"
    ]
  },
  {
    "id": "nyc-fair-fares",
    "name": "Fair Fares NYC",
    "operator": "NYC Department of Social Services / Human Resources Administration",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "transportation"
    ],
    "categories": [
      "transportation"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Explore help with transit costs",
    "description": "Check whether you may be able to pay less for subway, eligible bus, or Access-A-Ride trips.",
    "actionLabel": "Check program requirements",
    "eligibilityNote": "Age, income, residency, and existing transit-benefit rules apply; subway/bus and Access-A-Ride discount rules differ. Use the official screener for current rules.",
    "condition": null,
    "url": "https://www.nyc.gov/site/fairfares/index.page",
    "coverage": {
      "scope": "NYC residents",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "The patient says transit fares or transportation costs may be difficult, or chooses transit-cost help.",
      "doNotInfer": "Do not equate Medicaid, no car, or a long bus ride with income eligibility. Do not hardcode changing income tables or promise free transit.",
      "tier": "add-first",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/fairfares/index.page",
        "https://www.nyc.gov/site/fairfares/about/about.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "mta-reduced-fare",
    "name": "MTA Reduced-Fare program",
    "operator": "Metropolitan Transportation Authority",
    "sourceType": "public_transport_authority",
    "sourceKind": "transit_authority",
    "jurisdiction": null,
    "catalogTags": [
      "transportation",
      "accessibility"
    ],
    "categories": [
      "transportation",
      "accessibility"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Explore reduced transit fares",
    "description": "See fare discounts for riders age 65 or older and riders with qualifying disabilities.",
    "actionLabel": "See reduced-fare options",
    "eligibilityNote": "Age or qualifying-disability requirements and documentation apply. Follow the current application instructions; not every mode or travel time has the same fare rules.",
    "condition": "If you are 65 or older or have a qualifying disability",
    "url": "https://www.mta.info/fares-tolls/subway-bus/reduced-fare",
    "coverage": {
      "scope": "MTA service area, including NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Transport cost is a concern and the user volunteers relevant age/disability information, or explicitly explores this option.",
      "doNotInfer": "Do not presume disability eligibility from a diagnosis or confuse this with income-based Fair Fares. Do not promise same-day cards.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.mta.info/fares-tolls/subway-bus/reduced-fare"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "nyc-aging-transportation",
    "name": "NYC Aging transportation services",
    "operator": "NYC Department for the Aging and funded community providers",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "transportation"
    ],
    "categories": [
      "transportation"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "person",
    "goal": "Ask about transportation for older adults",
    "description": "Find local transportation programs for adults age 60 or older, including rides to essential medical and social-service appointments.",
    "actionLabel": "Find older-adult transportation",
    "eligibilityNote": "For adults age 60 or older. Ask the provider about its service area, scheduling and current capacity.",
    "condition": null,
    "url": "https://portal.311.nyc.gov/article/?kanumber=KA-02307",
    "coverage": {
      "scope": "NYC; individual providers have local service areas",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "The patient seeks transport help and voluntarily indicates being 60+ or selects older-adult options.",
      "doNotInfer": "Do not promise a ride, universal borough coverage, immediate availability, or eligibility from apparent age.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://portal.311.nyc.gov/article/?kanumber=KA-02307"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "For adults 60 or older. LivedCare doesn't ask for age.",
    "mergedFrom": []
  },
  {
    "id": "nyc-accessible-taxi-ehail",
    "name": "NYC accessible taxi options",
    "operator": "NYC Taxi and Limousine Commission; licensed taxi and car-service providers",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "transportation",
      "accessibility"
    ],
    "categories": [
      "transportation",
      "accessibility"
    ],
    "catalogSupportType": "paid_transport_information",
    "kind": "paid",
    "goal": "Find a wheelchair-accessible paid ride",
    "description": "See official ways to request a wheelchair-accessible taxi or car-service trip in NYC.",
    "actionLabel": "See accessible ride options",
    "eligibilityNote": "This is paid transportation, not financial assistance. Taxi or car-service fares apply; ask about the price and availability before booking.",
    "condition": null,
    "url": "https://www.nyc.gov/site/tlc/passengers/find-an-accessible-ride.page",
    "coverage": {
      "scope": "Trips originating in the five NYC boroughs; destination rules on official page",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "A patient requests wheelchair-accessible transportation, particularly where the need is vehicle accessibility rather than cost alone.",
      "doNotInfer": "Do not list as free transport or use the old MTM Accessible Dispatch app/booking site. TLC says that service ended February 28, 2026 and changed to Accessible Taxi E-hail.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/tlc/passengers/find-an-accessible-ride.page",
        "https://www.nyc.gov/site/tlc/about/accessible-dispatch.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "mta-accessible-trip-tools",
    "name": "MTA accessible travel tools",
    "operator": "Metropolitan Transportation Authority",
    "sourceType": "public_transport_authority",
    "sourceKind": "transit_authority",
    "jurisdiction": null,
    "catalogTags": [
      "transportation",
      "accessibility"
    ],
    "categories": [
      "transportation",
      "accessibility"
    ],
    "catalogSupportType": "external_trip_information",
    "kind": "trip_info",
    "goal": "Plan an accessible transit trip",
    "description": "Find accessible stations and check elevator or escalator outages before you travel.",
    "actionLabel": "Check accessible travel options",
    "eligibilityNote": "Information tools do not book rides. Service and elevator status can change, so check close to your trip.",
    "condition": null,
    "url": "https://www.mta.info/accessibility",
    "coverage": {
      "scope": "MTA system, including NYC subway and buses",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "The patient wants accessible route information or mentions trouble with stairs/elevators/transit access.",
      "doNotInfer": "Do not claim a route is currently accessible without checking live information, or treat the tool as a ride grant.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.mta.info/accessibility",
        "https://www.mta.info/elevator-escalator-status"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "acs-road-to-recovery",
    "name": "American Cancer Society Road To Recovery",
    "operator": "American Cancer Society",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "transportation"
    ],
    "categories": [
      "transportation"
    ],
    "catalogSupportType": "ride_request_information",
    "kind": "ride",
    "goal": "Ask about rides to cancer appointments",
    "description": "Ask whether volunteer rides to cancer-related medical appointments are available in your area.",
    "actionLabel": "Ask about local ride availability",
    "eligibilityNote": "For cancer-related appointments. Volunteer availability and other requirements apply; arranging a ride can take several business days. Some riders need an accompanying caregiver.",
    "condition": null,
    "url": "https://www.cancer.org/support-programs-and-services/road-to-recovery.html",
    "coverage": {
      "scope": "United States; local availability must be confirmed, including NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Transportation to cancer-related appointments is explicitly relevant.",
      "doNotInfer": "Do not assert NYC capacity, guaranteed rides, medical transport capability or eligibility merely from any chronic illness.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.cancer.org/support-programs-and-services/road-to-recovery.html"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Only for cancer-related appointments. LivedCare doesn't collect diagnoses.",
    "mergedFrom": []
  },
  {
    "id": "adapt-techworks-traid",
    "name": "ADAPT TechWorks / NYC TRAID",
    "operator": "ADAPT Community Network, New York City's regional TRAID center",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "equipment_supplies",
      "accessibility",
      "technology_telehealth"
    ],
    "categories": [
      "equipment_cost",
      "accessibility",
      "technology_telehealth"
    ],
    "catalogSupportType": "equipment_demo_and_loan_inquiry",
    "kind": "loan",
    "goal": "Explore assistive devices and short-term loans",
    "description": "Ask about trying assistive devices, learning how to use them, or borrowing selected equipment for a limited time.",
    "actionLabel": "Contact TechWorks",
    "eligibilityNote": "Free assistive-technology help is described for NYC children and adults. Only some devices are loaned, for limited periods; confirm suitability and stock directly.",
    "condition": null,
    "url": "https://adaptcommunitynetwork.org/service-options/technology/",
    "coverage": {
      "scope": "All five NYC boroughs; TechWorks centers in Brooklyn and Manhattan",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "A patient asks about assistive devices, adaptive technology or mobility/communication/daily-living equipment.",
      "doNotInfer": "Do not promise a blood-pressure cuff, glucose meter, permanent equipment donation, insurance coverage or a specific device in stock. Generic equipment-cost concern is not enough to promise a match.",
      "tier": "add-first",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://adaptcommunitynetwork.org/service-options/technology/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "cidny-benefits-navigation",
    "name": "Center for Independence of the Disabled, New York (CIDNY)",
    "operator": "Center for Independence of the Disabled, New York",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "accessibility",
      "transportation",
      "insurance",
      "housing",
      "equipment_supplies",
      "support_at_home"
    ],
    "categories": [
      "accessibility",
      "transportation",
      "insurance",
      "housing",
      "equipment_cost",
      "support_at_home"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "counselor",
    "goal": "Talk with a disability benefits counselor",
    "description": "Get help understanding disability-related services, benefits, applications and transportation options.",
    "actionLabel": "Ask CIDNY for help",
    "eligibilityNote": "Benefits counseling does not guarantee approval for a benefit or service. Confirm the relevant program and area served with intake staff.",
    "condition": null,
    "url": "https://www.cidny.org/gethelp/",
    "coverage": {
      "scope": "New Yorkers with disabilities; offices in Manhattan and Queens",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "A patient identifies a disability-related navigation need or asks for help exploring disability supports.",
      "doNotInfer": "Do not infer disability from age, diagnosis, vocabulary or ZIP. Do not show as a direct supplier of every mapped category.",
      "tier": "add-first",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.cidny.org/gethelp/",
        "https://www.cidny.org/services/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "new-york-relay",
    "name": "New York Relay (711)",
    "operator": "New York Relay service",
    "sourceType": "service_provider",
    "sourceKind": "service_provider",
    "jurisdiction": null,
    "catalogTags": [
      "accessibility",
      "language_communication"
    ],
    "categories": [
      "accessibility",
      "language_communication"
    ],
    "catalogSupportType": "communication_service",
    "kind": "phone_access",
    "goal": "Get help making a phone call",
    "description": "Explore telephone relay services for people with hearing or speech-related communication needs.",
    "actionLabel": "Learn how relay calls work",
    "eligibilityNote": "Different relay options work with different communication methods and devices. Review the service information to choose an appropriate option.",
    "condition": null,
    "url": "https://nyrelay.com/relay-services/what-is-relay/",
    "coverage": {
      "scope": "New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "The patient requests support for hearing/speech-related telephone communication.",
      "doNotInfer": "Do not label general language preference or limited English as a hearing/speech disability. This is not the same as a medical-language interpreter service.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://nyrelay.com/relay-services/what-is-relay/",
        "https://portal.311.nyc.gov/article/?kanumber=KA-02674"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official program page text reviewed online. No service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "nyc-childcare-referrals",
    "name": "NYC Child Care Resource & Referral Consortium",
    "operator": "NYC Child Care Resource & Referral Consortium",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "childcare_caregiving"
    ],
    "categories": [
      "caregiving"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "person",
    "goal": "Find childcare with help from a person",
    "description": "Talk with a referral service about childcare options that fit your family's needs.",
    "actionLabel": "Find childcare help",
    "eligibilityNote": "Referrals do not guarantee a place, subsidy, or short-notice care. Confirm provider hours and costs.",
    "condition": null,
    "url": "https://nyccrr.org/",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Childcare availability is a stated concern or the patient chooses childcare help.",
      "doNotInfer": "Do not treat ordinary caregiving responsibilities as proof of unavailable childcare.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://nyccrr.org/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "acs-childcare-vouchers",
    "name": "ACS child care vouchers",
    "operator": "NYC Administration for Children's Services",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "childcare_caregiving"
    ],
    "categories": [
      "caregiving"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Explore help paying for childcare",
    "description": "Check current childcare-assistance rules and application options.",
    "actionLabel": "Check childcare assistance options",
    "eligibilityNote": "Age, income and reason-for-care rules apply. As of December 1, 2026, new eligible applicants not on cash assistance generally join a waitlist; some are invited off it. Follow the current ACS instructions.",
    "condition": null,
    "url": "https://www.nyc.gov/site/acs/early-care/families.page",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient asks about childcare costs or chooses childcare financial support.",
      "doNotInfer": "Do not promise an immediate voucher or childcare for an upcoming visit. Recheck the current waitlist notice.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/acs/early-care/families.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "ny-connects",
    "name": "NY Connects",
    "operator": "NYC Aging / New York State Office for the Aging",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "support_at_home",
      "childcare_caregiving",
      "accessibility"
    ],
    "categories": [
      "support_at_home",
      "caregiving",
      "accessibility"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "person",
    "goal": "Find help for daily life at home",
    "description": "Talk with someone about home care, long-term support, benefits, and caregiver services.",
    "actionLabel": "Find long-term support",
    "eligibilityNote": "Information and navigation are available across ages and incomes. Each referred service has its own assessment and availability rules.",
    "condition": null,
    "url": "https://www.nyc.gov/site/dfta/services/ny-connects.page",
    "coverage": {
      "scope": "NYC; NY Connects also operates statewide",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient describes needing help at home, long-term support, or caregiver navigation.",
      "doNotInfer": "Do not imply a home aide will be assigned or that long-term services are automatically covered.",
      "tier": "core",
      "recommendedFirstBatch": true
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/dfta/services/ny-connects.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "nyc-aging-caregiver-support",
    "name": "NYC Aging caregiver support",
    "operator": "NYC Department for the Aging and community providers",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "childcare_caregiving",
      "support_at_home"
    ],
    "categories": [
      "caregiving",
      "support_at_home"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "person",
    "goal": "Get support while caring for someone",
    "description": "Explore caregiver counseling, training, support groups, and respite options.",
    "actionLabel": "Find caregiver support",
    "eligibilityNote": "Programs serve specified older-adult, dementia and kinship caregiving situations. Ask the provider about fit, respite availability and any costs.",
    "condition": null,
    "url": "https://www.nyc.gov/site/dfta/services/caregiving.page",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient describes a relevant caregiving need or chooses to explore caregiver services.",
      "doNotInfer": "Do not present elder-care respite as ordinary childcare, guaranteed free home care or immediate cover for an appointment.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/dfta/services/caregiving.page",
        "https://portal.311.nyc.gov/article/?kanumber=KA-02045"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "ican-long-term-care",
    "name": "Independent Consumer Advocacy Network (ICAN)",
    "operator": "Community Service Society of New York",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "insurance",
      "support_at_home",
      "accessibility"
    ],
    "categories": [
      "insurance",
      "support_at_home",
      "accessibility"
    ],
    "catalogSupportType": "human_navigation",
    "kind": "counselor",
    "goal": "Get help with Medicaid long-term care",
    "description": "Get independent help understanding or using Medicaid managed long-term-care services.",
    "actionLabel": "Talk with an ICAN counselor",
    "eligibilityNote": "This service focuses on Medicaid managed care and long-term-care needs. Counseling is free; coverage or appeal results are not guaranteed.",
    "condition": null,
    "url": "https://icannys.org/aboutican/",
    "coverage": {
      "scope": "New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient asks about Medicaid long-term care, home-care coverage or a related service denial.",
      "doNotInfer": "Do not infer Medicaid enrollment or long-term-care eligibility from disability or illness alone.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://icannys.org/aboutican/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Needs Medicaid long-term-care status or a related denial. LivedCare doesn't detect this today.",
    "mergedFrom": []
  },
  {
    "id": "nyc-protected-time-off",
    "name": "NYC protected time off information",
    "operator": "NYC Department of Consumer and Worker Protection",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "work_scheduling"
    ],
    "categories": [
      "work_schedule"
    ],
    "catalogSupportType": "employment_rights_information",
    "kind": "rights",
    "goal": "Explore help with time off for care",
    "description": "Read the City's information on protected time off and how to ask about your workplace situation.",
    "actionLabel": "Ask about time-off rights",
    "eligibilityNote": "Coverage and available leave depend on the circumstances. DCWP can explain the rules; LivedCare does not decide employment rights.",
    "condition": null,
    "url": "https://www.nyc.gov/site/dca/about/paid-sick-leave-law.page",
    "coverage": {
      "scope": "People working in NYC, subject to coverage rules",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient specifically reports trouble obtaining time off, employer refusal, or asks about workplace leave.",
      "doNotInfer": "Do not route a simple clinic-hours question to legal help or promise a specific amount of leave. Clinic scheduling remains the first route for appointment availability.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/dca/about/paid-sick-leave-law.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "ny-paid-family-leave",
    "name": "New York Paid Family Leave for family care",
    "operator": "New York State Paid Family Leave",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nys",
    "catalogTags": [
      "work_scheduling",
      "childcare_caregiving"
    ],
    "categories": [
      "work_schedule",
      "caregiving"
    ],
    "catalogSupportType": "benefit_information",
    "kind": "info",
    "goal": "Explore leave to care for a family member",
    "description": "Learn about leave from work to care for a family member with a serious health condition.",
    "actionLabel": "Review family-care leave",
    "eligibilityNote": "Employment, family relationship and health-certification rules apply. The insurer decides eligibility. This family-care route is not leave for the worker's own medical condition.",
    "condition": null,
    "url": "https://paidfamilyleave.ny.gov/paid-family-leave-family-care",
    "coverage": {
      "scope": "Eligible workers in New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient asks about leave to care for a family member with a serious condition.",
      "doNotInfer": "Do not recommend this as the default solution for the patient's own follow-up appointment or routine daycare coverage.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://paidfamilyleave.ny.gov/paid-family-leave-family-care",
        "https://ag.ny.gov/resources/individuals/workers-rights/benefits-and-leave"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "For leave to care for a family member with a serious condition. Too narrow to route safely; not for the patient's own appointments.",
    "mergedFrom": []
  },
  {
    "id": "lifeline-phone-internet",
    "name": "Lifeline",
    "operator": "Federal Communications Commission; Universal Service Administrative Company",
    "sourceType": "government_program",
    "sourceKind": "government",
    "jurisdiction": "federal",
    "catalogTags": [
      "technology_telehealth"
    ],
    "categories": [
      "technology_telehealth"
    ],
    "catalogSupportType": "application_information",
    "kind": "application",
    "goal": "Explore help paying for phone or internet service",
    "description": "Learn how to apply for a phone or internet discount through a participating company.",
    "actionLabel": "Explore Lifeline",
    "eligibilityNote": "Household eligibility and participating-company rules apply. A household generally receives one discount; service and device offers vary.",
    "condition": null,
    "url": "https://www.lifelinesupport.org/how-to-apply/",
    "coverage": {
      "scope": "United States; use the New York application route",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient describes phone or internet affordability concerns or chooses cost help.",
      "doNotInfer": "Do not promise a free smartphone, unlimited data or a suitable connection for every video visit.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.lifelinesupport.org/how-to-apply/",
        "https://access.nyc.gov/programs/lifeline/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  },
  {
    "id": "big-apple-connect",
    "name": "Big Apple Connect",
    "operator": "NYC Office of Technology and Innovation",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "technology_telehealth"
    ],
    "categories": [
      "technology_telehealth"
    ],
    "catalogSupportType": "enrollment_information",
    "kind": "application",
    "goal": "Check internet options at a NYCHA development",
    "description": "See whether your NYCHA development participates in the City's home-internet program.",
    "actionLabel": "Check participating developments",
    "eligibilityNote": "Only listed developments and program services are included. Additional paid upgrades can cost extra; confirm the package with the participating provider.",
    "condition": null,
    "url": "https://www.nyc.gov/assets/bigappleconnect/",
    "coverage": {
      "scope": "Participating NYCHA developments in NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient voluntarily identifies a relevant NYCHA residence and internet concern, or chooses to explore this conditional option.",
      "doNotInfer": "Do not infer NYCHA residency from a ZIP code, housing difficulty or income.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/assets/bigappleconnect/",
        "https://portal.311.nyc.gov/article/?kanumber=KA-03558"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official NYC311 description and indexed OTI page reviewed; OTI direct page had no readable lines. Enrollment not attempted.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Only for participating NYCHA developments. LivedCare never infers NYCHA residence.",
    "mergedFrom": []
  },
  {
    "id": "nyc-gigabit-centers",
    "name": "NYC Gigabit Centers",
    "operator": "NYC Office of Technology and Innovation and community partners",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "technology_telehealth"
    ],
    "categories": [
      "technology_telehealth"
    ],
    "catalogSupportType": "external_locator",
    "kind": "locator",
    "goal": "Find help building digital skills",
    "description": "Find community locations offering technology instruction and access to computers or connected devices.",
    "actionLabel": "Find technology help",
    "eligibilityNote": "Contact the site about hours, classes and device access. A public technology center is not a verified private space for a medical video visit.",
    "condition": null,
    "url": "https://www.nyc.gov/content/oti/pages/gigabit-centers",
    "coverage": {
      "scope": "NYC; participating sites by borough",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient wants help using a device, internet tools or video technology.",
      "doNotInfer": "Do not promise a take-home device or private telehealth room. Keep questions about a clinic's video platform with that clinic.",
      "tier": "expanded",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/content/oti/pages/gigabit-centers"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official indexed OTI content reviewed; direct response was a JavaScript/navigation shell. Individual center hours and services not contacted.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Technology concerns route to the clinic first. Not a private space for video visits.",
    "mergedFrom": []
  },
  {
    "id": "hh-language-assistance",
    "name": "NYC Health + Hospitals language assistance",
    "operator": "NYC Health + Hospitals",
    "sourceType": "public_health_system",
    "sourceKind": "public_health_system",
    "jurisdiction": null,
    "catalogTags": [
      "language_communication",
      "accessibility"
    ],
    "categories": [
      "language_communication",
      "accessibility"
    ],
    "catalogSupportType": "clinic_service_information",
    "kind": "info",
    "goal": "Ask your health system for language support",
    "description": "Learn how to request an interpreter or communication assistance at NYC Health + Hospitals.",
    "actionLabel": "See how to request language help",
    "eligibilityNote": "This page describes services within NYC Health + Hospitals. If your care is elsewhere, ask your own clinic about its services.",
    "condition": null,
    "url": "https://www.nychealthandhospitals.org/services/language-assistance/",
    "coverage": {
      "scope": "NYC Health + Hospitals facilities",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient requests interpretation or communication support and uses H+H, or chooses to explore this information.",
      "doNotInfer": "Language preference alone must not become a barrier or an automatic interpreter need. Do not suggest this system supplies interpreters to every outside practice.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nychealthandhospitals.org/services/language-assistance/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Only for NYC Health + Hospitals patients who request an interpreter. Language concerns route to the patient's own clinic.",
    "mergedFrom": []
  },
  {
    "id": "nyc-language-access-hub",
    "name": "NYC Language Access Hub",
    "operator": "NYC Mayor's Office of Immigrant Affairs",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "language_communication"
    ],
    "categories": [
      "language_communication"
    ],
    "catalogSupportType": "city_service_information",
    "kind": "info",
    "goal": "Get city-service help in your language",
    "description": "Learn how to request language assistance when contacting NYC agencies.",
    "actionLabel": "See city language support",
    "eligibilityNote": "This is guidance for city services, not a medical interpreter booking service for all clinics.",
    "condition": null,
    "url": "https://www.nyc.gov/site/immigrants/language-needs/language-access-hub.page",
    "coverage": {
      "scope": "NYC government agencies",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "Patient wants language assistance applying for city services or benefits.",
      "doNotInfer": "Do not infer immigration status or limited English from a preferred language. Show as optional help when requested.",
      "tier": "conditional",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.nyc.gov/site/immigrants/language-needs/language-access-hub.page"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "inactive",
    "inactiveReason": "Only for language help with city agencies when requested. Language concerns route to the patient's own clinic.",
    "mergedFrom": []
  },
  {
    "id": "nyc311-general-navigation",
    "name": "NYC311",
    "operator": "City of New York",
    "sourceType": "government",
    "sourceKind": "government",
    "jurisdiction": "nyc",
    "catalogTags": [
      "general_navigation"
    ],
    "categories": [],
    "catalogSupportType": "general_fallback",
    "kind": "city_services",
    "goal": "Talk to someone about city services",
    "description": "Ask for help finding the city service or community-support information you need.",
    "actionLabel": "Explore NYC311 services",
    "eligibilityNote": "Information and referral, not emergency response, benefit approval or a guarantee of service. Use targeted clinic contacts for clinic-only questions.",
    "condition": null,
    "url": "https://portal.311.nyc.gov/",
    "coverage": {
      "scope": "NYC",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "NYC community need is present and no narrower route fits, or the patient asks for general city-service help.",
      "doNotInfer": "Do not insert into a no-barrier result, every printed summary, or a clinic-only scheduling result.",
      "tier": "fallback",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://portal.311.nyc.gov/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": [
      "curated:nyc-311"
    ]
  },
  {
    "id": "ny211-regional-directory",
    "name": "211 New York regional directory",
    "operator": "211 New York State",
    "sourceType": "nonprofit_official",
    "sourceKind": "nonprofit",
    "jurisdiction": null,
    "catalogTags": [
      "general_navigation"
    ],
    "categories": [],
    "catalogSupportType": "general_fallback",
    "kind": "city_services",
    "goal": "Find a regional help service",
    "description": "Find the information-and-referral service for your New York county.",
    "actionLabel": "Find regional help",
    "eligibilityNote": "The directory routes NYC's five boroughs to NYC311. Other regions have their own contacts and coverage.",
    "condition": null,
    "url": "https://www.211newyork.org/regions/",
    "coverage": {
      "scope": "New York State",
      "matching": "external_handoff_not_distance_ranked"
    },
    "routing": {
      "suggestWhen": "User outside NYC but within New York State seeks community resources, or deliberately explores regional support.",
      "doNotInfer": "Do not tell all NYC users that a separate local 211 service has been confirmed. For locations outside NY, use the existing national fallback instead.",
      "tier": "fallback",
      "recommendedFirstBatch": false
    },
    "evidence": {
      "sourceUrls": [
        "https://www.211newyork.org/regions/"
      ],
      "sourceReviewedOn": "2026-12-01",
      "reviewMethod": "public_source_review",
      "reviewNotes": "Official government or provider content reviewed online; no service transaction or provider contact.",
      "implementationNotes": [],
      "humanVerifiedOn": null,
      "serviceAvailabilityChecked": false,
      "patientEligibilityAssessed": false
    },
    "status": "active",
    "inactiveReason": null,
    "mergedFrom": []
  }
];
