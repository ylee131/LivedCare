import { z } from "zod";
import { CATEGORY_IDS, CHIP_IDS, CONFIDENCE_IDS } from "./categories";

/* ------------------------------------------------------------------ */
/* Request                                                             */
/* ------------------------------------------------------------------ */

export const MAX_PLAN_CHARS = 3000;
export const MAX_CONTEXT_CHARS = 3000;

export const AnalyzeRequestSchema = z.object({
  carePlan: z.string().trim().min(10, "Please describe your care plan in a few words.").max(MAX_PLAN_CHARS),
  lifeContext: z.string().trim().max(MAX_CONTEXT_CHARS).default(""),
  selectedTopics: z.array(z.enum(CHIP_IDS)).max(CHIP_IDS.length).default([]),
  confidence: z.enum(CONFIDENCE_IDS).nullable().default(null),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

/* ------------------------------------------------------------------ */
/* Structured model output (what Claude must return)                   */
/* Kept free of length constraints so it is compatible with structured */
/* outputs; limits are enforced afterwards by the guardrail layer.     */
/* ------------------------------------------------------------------ */

export const CERTAINTY = ["PATIENT_STATED", "POSSIBLE", "NEEDS_CLARIFICATION"] as const;
export type Certainty = (typeof CERTAINTY)[number];

export const EVIDENCE_SOURCES = ["patient_text", "selected_topic", "care_plan", "none"] as const;
export type EvidenceSource = (typeof EVIDENCE_SOURCES)[number];

export const AiCarePlanStepSchema = z.object({
  id: z.string().describe('Short id like "step-1".'),
  action: z
    .string()
    .describe("The step restated in plain, friendly language (6th–8th grade). Never change doses, timing, or meaning."),
  sourceText: z.string().describe("The exact words from the care plan this step comes from. Copy verbatim."),
  isAmbiguous: z.boolean().describe("True if the instruction is unclear or missing key details."),
  clarificationNote: z
    .string()
    .nullable()
    .describe("If ambiguous: what is unclear, phrased neutrally. Otherwise null."),
});

export const AiSupportConditionSchema = z.object({
  label: z.string().describe('A short logistical option, e.g. "Evening appointment". Not medical advice.'),
  question: z.string().describe('The question the patient could ask, e.g. "Do you offer evening appointments?"'),
});

export const AiIssueSchema = z.object({
  id: z.string().describe('Short id like "issue-1".'),
  category: z.enum(CATEGORY_IDS),
  certainty: z.enum(CERTAINTY),
  evidenceSource: z.enum(EVIDENCE_SOURCES),
  evidence: z
    .string()
    .nullable()
    .describe(
      "For patient_text: an exact quote copied from the patient's own words. For care_plan: an exact quote from the care plan. For selected_topic: the topic label. Otherwise null.",
    ),
  connectedStepIds: z.array(z.string()),
  title: z.string().describe("A short, kind headline for this concern (max ~8 words)."),
  whyItMayMatter: z.string().describe("One or two plain sentences on why this may make the step harder. No medical advice."),
  questionForCareTeam: z.string().describe("One respectful question the patient could ask their care team."),
  supportConditions: z
    .array(AiSupportConditionSchema)
    .describe("2–5 logistical possibilities that might make the step workable, each with a question to ask."),
});

export const AiInteractionSchema = z.object({
  issueIds: z.array(z.string()).describe("Two or more issue ids that combine."),
  stepId: z.string(),
  explanation: z.string().describe("One or two sentences on how these combine, using only what the patient said."),
});

export const AiMissingInfoSchema = z.object({
  stepId: z.string().nullable(),
  description: z.string().describe("What is not yet known, in plain language."),
  question: z.string().describe("A question that would clear this up."),
});

export const AiQuestionSchema = z.object({
  text: z.string(),
  relatedIssueIds: z.array(z.string()),
});

export const AiAnalysisSchema = z.object({
  carePlanSteps: z.array(AiCarePlanStepSchema),
  feasibilityIssues: z.array(AiIssueSchema),
  interactions: z.array(AiInteractionSchema),
  missingInformation: z.array(AiMissingInfoSchema),
  questionsForCareTeam: z.array(AiQuestionSchema),
  patientReportedNoBarriers: z
    .boolean()
    .describe("True only if the patient clearly said the plan feels manageable and named no difficulties."),
});

export type AiAnalysis = z.infer<typeof AiAnalysisSchema>;
export type AiIssue = z.infer<typeof AiIssueSchema>;
export type AiCarePlanStep = z.infer<typeof AiCarePlanStepSchema>;

/* ------------------------------------------------------------------ */
/* Final result returned to the browser (after guardrails)             */
/* ------------------------------------------------------------------ */

export type StepStatus = "workable" | "discuss" | "more_info";

export interface CarePlanStep {
  id: string;
  action: string;
  sourceText: string;
  isAmbiguous: boolean;
  clarificationNote: string | null;
  status: StepStatus;
  issueIds: string[];
}

export interface SupportCondition {
  label: string;
  question: string;
}

export interface FeasibilityIssue {
  id: string;
  category: (typeof CATEGORY_IDS)[number];
  certainty: Certainty;
  evidenceSource: EvidenceSource;
  evidence: string | null;
  connectedStepIds: string[];
  /**
   * Connected steps whose activity the patient's own words mention (computed by
   * the guardrails). Links to other connected steps are inferences.
   */
  statedStepIds: string[];
  title: string;
  whyItMayMatter: string;
  questionForCareTeam: string;
  supportConditions: SupportCondition[];
}

export interface Interaction {
  issueIds: string[];
  stepId: string;
  explanation: string;
}

export interface MissingInfo {
  stepId: string | null;
  description: string;
  question: string;
}

export interface CareTeamQuestion {
  id: string;
  text: string;
  relatedIssueIds: string[];
  /**
   * Why this question exists (provenance). Every question must trace to a
   * concern, a real gap, an ambiguity in the plan, plan-level uncertainty, or
   * an idea the patient picked.
   */
  basis?: "issue" | "missing_info" | "ambiguity" | "plan_uncertainty" | "patient_choice";
}

export interface PersonnelSuggestion {
  role: string;
  reasons: string[];
  categories: string[];
}

export type GuardrailEventType =
  | "downgraded_certainty"
  | "removed_unsupported_issue"
  | "removed_ungrounded_step"
  | "removed_unsupported_interaction"
  | "rewrote_unsafe_text"
  | "removed_contact_details"
  | "trimmed_questions"
  | "removed_untraceable_question"
  | "fixed_reference"
  | "kept_step_as_written";

export interface GuardrailEvent {
  type: GuardrailEventType;
  detail: string;
}

export interface AnalysisResult {
  source: "live" | "sample";
  steps: CarePlanStep[];
  issues: FeasibilityIssue[];
  interactions: Interaction[];
  missingInformation: MissingInfo[];
  questions: CareTeamQuestion[];
  personnel: PersonnelSuggestion[];
  resourceCategories: string[];
  patientReportedNoBarriers: boolean;
  /** The patient is unsure about the plan overall without naming a specific step or barrier. */
  planUncertain: boolean;
  guardrails: GuardrailEvent[];
  /** Patient's own words after redaction — used to show evidence quotes. */
  redactions: number;
}
