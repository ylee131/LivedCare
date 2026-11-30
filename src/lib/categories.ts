/**
 * Barrier categories, the patient-facing chips, and the deterministic
 * mapping from a category to the TYPES of people who may be able to help.
 *
 * Roles come from this fixed table — never from the model — so the app can
 * never invent a specific staff member or a role that sounds official.
 */

export const CATEGORY_IDS = [
  "medication_cost",
  "insurance",
  "transportation",
  "work_schedule",
  "caregiving",
  "food_diet",
  "pharmacy_access",
  "understanding_instructions",
  "language_communication",
  "technology_telehealth",
  "housing",
  "accessibility",
  "support_at_home",
  "equipment_cost",
  "other",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  /** Short label for compact badges. */
  short: string;
  /** People who may be able to help. Phrased as types of roles, not people. */
  roles: string[];
  /** Why someone in these roles may help. Plain language. */
  roleReason: string;
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  medication_cost: {
    id: "medication_cost",
    label: "Medication cost",
    short: "Cost",
    roles: ["Pharmacist", "Financial counselor", "Patient navigator"],
    roleReason: "They may know about lower-cost options, coupons, or assistance programs.",
  },
  insurance: {
    id: "insurance",
    label: "Insurance",
    short: "Insurance",
    roles: ["Financial counselor", "Insurance representative", "Patient navigator"],
    roleReason: "They can help explain what your plan covers and what you may owe.",
  },
  transportation: {
    id: "transportation",
    label: "Transportation",
    short: "Getting there",
    roles: ["Social worker", "Community health worker", "Patient navigator"],
    roleReason: "They may know about ride programs or other ways to get to appointments.",
  },
  work_schedule: {
    id: "work_schedule",
    label: "Work or scheduling",
    short: "Schedule",
    roles: ["Scheduling team", "Social worker"],
    roleReason: "They may be able to find times that fit your schedule or help with work paperwork.",
  },
  caregiving: {
    id: "caregiving",
    label: "Childcare or caregiving",
    short: "Caregiving",
    roles: ["Social worker", "Community health worker"],
    roleReason: "They may know about support for people caring for children or family members.",
  },
  food_diet: {
    id: "food_diet",
    label: "Food or diet",
    short: "Food",
    roles: ["Social worker", "Community health worker", "Dietitian (when your care team thinks it fits)"],
    roleReason: "They may help with food access or with making diet changes that fit your life.",
  },
  pharmacy_access: {
    id: "pharmacy_access",
    label: "Pharmacy access",
    short: "Pharmacy",
    roles: ["Pharmacist", "Nurse", "Patient navigator"],
    roleReason: "They may know about delivery, mail order, or a pharmacy closer to you.",
  },
  understanding_instructions: {
    id: "understanding_instructions",
    label: "Understanding instructions",
    short: "Instructions",
    roles: ["Physician", "Nurse", "Pharmacist"],
    roleReason: "They can go over your instructions again until they make sense.",
  },
  language_communication: {
    id: "language_communication",
    label: "Language or communication",
    short: "Language",
    roles: ["Interpreter services / language access team"],
    roleReason: "Many clinics can provide an interpreter or translated instructions.",
  },
  technology_telehealth: {
    id: "technology_telehealth",
    label: "Technology / telehealth",
    short: "Technology",
    roles: ["Scheduling team", "Patient navigator"],
    roleReason: "They may help you set up a video visit or offer a phone or in-person option.",
  },
  housing: {
    id: "housing",
    label: "Housing",
    short: "Housing",
    roles: ["Social worker", "Community health worker"],
    roleReason: "They may know about housing help and how to fit care around your situation.",
  },
  accessibility: {
    id: "accessibility",
    label: "Accessibility",
    short: "Accessibility",
    roles: ["Nurse", "Social worker", "Patient navigator"],
    roleReason: "They may help arrange accommodations so care is easier to reach and use.",
  },
  support_at_home: {
    id: "support_at_home",
    label: "Support at home",
    short: "Support",
    roles: ["Social worker", "Nurse", "Community health worker"],
    roleReason: "They may know about help at home or ways to make the plan easier day to day.",
  },
  equipment_cost: {
    id: "equipment_cost",
    label: "Equipment or supplies",
    short: "Supplies",
    roles: ["Pharmacist", "Financial counselor", "Nurse"],
    roleReason: "They may know if supplies are covered or if lower-cost options exist.",
  },
  other: {
    id: "other",
    label: "Something else",
    short: "Other",
    roles: ["Nurse", "Patient navigator"],
    roleReason: "They can help figure out who is the right person to ask.",
  },
};

/** Patient-facing chips on the "Your life" screen. */
export const LIFE_CHIPS = [
  { id: "medication_cost", label: "Medication cost" },
  { id: "insurance", label: "Insurance" },
  { id: "transportation", label: "Transportation" },
  { id: "work_schedule", label: "Work or scheduling" },
  { id: "caregiving", label: "Childcare or caregiving" },
  { id: "food_diet", label: "Food or diet" },
  { id: "pharmacy_access", label: "Pharmacy access" },
  { id: "understanding_instructions", label: "Understanding instructions" },
  { id: "language_communication", label: "Language or communication" },
  { id: "technology_telehealth", label: "Technology / telehealth" },
  { id: "housing", label: "Housing" },
  { id: "accessibility", label: "Accessibility" },
  { id: "support_at_home", label: "Support at home" },
  { id: "something_else", label: "Something else" },
  { id: "not_sure", label: "I'm not sure" },
] as const;

export type ChipId = (typeof LIFE_CHIPS)[number]["id"];
export const CHIP_IDS = LIFE_CHIPS.map((c) => c.id) as [ChipId, ...ChipId[]];

export function chipLabel(id: string): string | undefined {
  return LIFE_CHIPS.find((c) => c.id === id)?.label;
}

export const CONFIDENCE_OPTIONS = [
  { id: "very_confident", label: "Very confident" },
  { id: "mostly_confident", label: "Mostly confident" },
  { id: "not_sure", label: "Not sure" },
  { id: "some_parts_difficult", label: "Some parts feel difficult" },
  { id: "dont_know_where_to_start", label: "I don't know where to start" },
] as const;

export type ConfidenceId = (typeof CONFIDENCE_OPTIONS)[number]["id"];
export const CONFIDENCE_IDS = CONFIDENCE_OPTIONS.map((c) => c.id) as [
  ConfidenceId,
  ...ConfidenceId[],
];

export function confidenceLabel(id: string | null | undefined): string | undefined {
  return CONFIDENCE_OPTIONS.find((c) => c.id === id)?.label;
}

/**
 * Role-specific descriptions for "People who may be able to help".
 * Fixed, cautious wording ("may help"); never implies every clinic has every role.
 */
export const ROLE_DESCRIPTIONS: Record<string, string> = {
  Pharmacist:
    "May help explain medication instructions, pharmacy access, generic options, or medication-cost questions.",
  "Financial counselor":
    "May help you understand healthcare costs, financial assistance, or insurance-related cost questions.",
  "Patient navigator": "May help coordinate your care and connect you with services or resources.",
  "Insurance representative": "May help explain what your insurance plan covers and what you may owe.",
  "Social worker":
    "May help with social or practical concerns such as transportation, food, housing, caregiving, or other support.",
  "Community health worker":
    "May help you find local services and connect your care plan with community resources.",
  "Scheduling team": "May help find appointment times or visit types (like video visits) your clinic offers.",
  Nurse: "May help go over your instructions, answer questions about your plan, and point you to the right person.",
  Physician: "May help explain your care plan and talk through options with you.",
  "Interpreter services / language access team":
    "May help you talk with your care team and get information in your preferred language.",
  "Dietitian (when your care team thinks it fits)":
    "May help plan food changes that fit your budget, culture, and daily life.",
};

export function roleDescription(role: string): string {
  return ROLE_DESCRIPTIONS[role] ?? "May be able to help with this. Ask your care team.";
}

/**
 * Patient-facing wording for resource groups and contextual "find support" links.
 * Wording only: whether a link is shown at all is decided by
 * `hasLocalSupport()` in `resources/coverage.ts` (deterministic directory data).
 */
export const SUPPORT_TOPICS: Partial<Record<CategoryId, { group: string; cta: string }>> = {
  transportation: { group: "Help getting to appointments", cta: "Find transportation support near me" },
  medication_cost: { group: "Help with medication costs", cta: "Find cost-support resources" },
  insurance: { group: "Help with insurance and coverage", cta: "Find insurance help" },
  equipment_cost: { group: "Help with equipment or supplies", cta: "Find supply-cost support" },
  food_diet: { group: "Help with food", cta: "Find food support near me" },
  caregiving: { group: "Help with childcare or caregiving", cta: "Find caregiving support" },
  housing: { group: "Help with housing", cta: "Find housing support" },
  accessibility: { group: "Help with accessibility", cta: "Find accessibility support" },
  support_at_home: { group: "Support at home", cta: "Find support at home" },
  work_schedule: { group: "Help with work and scheduling", cta: "Find work-related support" },
  other: { group: "Other support", cta: "Find support near me" },
};

/**
 * Where a concern is usually addressed — deterministic routing.
 *  - care_team: clinic workflow (scheduling, instructions, visit format, pharmacy).
 *  - community: social or community services.
 *  - both: the care team AND community programs may help.
 * Care-team concerns are never pushed into community-resource navigation, and
 * 211 is only offered for concerns that suit community/social-service help.
 */
export type CareRoute = "care_team" | "community" | "both";

export const CATEGORY_ROUTE: Record<CategoryId, CareRoute> = {
  work_schedule: "care_team",
  understanding_instructions: "care_team",
  language_communication: "care_team",
  technology_telehealth: "care_team",
  pharmacy_access: "care_team",
  food_diet: "community",
  housing: "community",
  caregiving: "community",
  support_at_home: "community",
  medication_cost: "both",
  insurance: "both",
  equipment_cost: "both",
  transportation: "both",
  accessibility: "both",
  other: "both",
};

export function routeFor(category: CategoryId): CareRoute {
  return CATEGORY_ROUTE[category];
}

/** Where to start for concerns the clinic usually handles. Cautious wording. */
export const CARE_TEAM_START: Partial<Record<CategoryId, string>> = {
  work_schedule: "Your clinic's scheduling team may be the best place to start.",
  technology_telehealth: "Your clinic's scheduling team may be the best place to start.",
  understanding_instructions: "Your doctor, nurse, or pharmacist may be the best place to start.",
  language_communication: "Your clinic's interpreter or language-access services may be the best place to start.",
  pharmacy_access: "Your pharmacist may be the best place to start.",
};
