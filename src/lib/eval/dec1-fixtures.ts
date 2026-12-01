/**
 * Model-shaped outputs reproducing the December 1 release tests (Dec1-T1, T4, T5, T6).
 * They feed the REAL guardrail and question-assembly logic; nothing here is a final result.
 */
import type { GuardrailInput } from "@/lib/guardrails";
import type { AiAnalysis, AiIssue } from "@/lib/schema";

const step = (id: string, action: string, sourceText: string, clarificationNote: string | null = null) => ({
  id,
  action,
  sourceText,
  isAmbiguous: clarificationNote !== null,
  clarificationNote,
});
const sc = (label: string, question: string) => ({ label, question });
export function issue(p: Partial<AiIssue> & Pick<AiIssue, "id" | "category" | "certainty" | "evidenceSource">): AiIssue {
  return { evidence: null, connectedStepIds: ["step-2"], title: "A concern", whyItMayMatter: "This may make the step harder.", questionForCareTeam: "Who can I talk to about this?", supportConditions: [], ...p };
}

/* ---- Dec1-T4: explicit appointment / work conflict ---- */
export const T4_INPUT: GuardrailInput = {
  carePlan: "Take my medication every morning. Return to the clinic in two weeks.",
  lifeContext:
    "Taking my medication is manageable. The available clinic appointments overlap with my work schedule, so I need to ask the clinic about another appointment time. Transportation, childcare, and costs are not concerns.",
  selectedTopics: [],
  confidence: "some_parts_difficult",
};
export const T4_SCHEDULE_IDEAS = [
  sc("Evening appointments", "Do you offer evening appointments?"),
  sc("Weekend appointments", "Are weekend appointments available?"),
  sc("Early morning appointments", "Can I get an early morning appointment before work?"),
  sc("Video visit", "Could my follow-up be a video visit?"),
  sc("Waitlist for openings", "Can I be put on a waitlist for earlier openings?"),
];
export function t4Raw(evidence = "The available clinic appointments overlap with my work schedule"): AiAnalysis {
  return {
    carePlanSteps: [
      step("step-1", "Take your medication every morning.", "Take my medication every morning"),
      step("step-2", "Return to the clinic in two weeks.", "Return to the clinic in two weeks"),
    ],
    feasibilityIssues: [
      issue({
        id: "issue-1",
        category: "work_schedule",
        certainty: "POSSIBLE",
        evidenceSource: "patient_text",
        evidence,
        title: "Appointment times and work",
        questionForCareTeam: "Are there other appointment times available that don't overlap with my work schedule?",
        supportConditions: T4_SCHEDULE_IDEAS,
      }),
    ],
    interactions: [],
    missingInformation: [],
    questionsForCareTeam: [
      { text: "Are there other appointment times available that don't overlap with my work schedule?", relatedIssueIds: ["issue-1"] },
    ],
    patientReportedNoBarriers: false,
  };
}

/* ---- Dec1-T6: monitor cost only ---- */
export const T6_INPUT: GuardrailInput = {
  carePlan: "Take my blood pressure medicine once a day. Check my blood pressure at home.",
  lifeContext:
    "My medication is covered and easy to take. I need a blood pressure monitor, but I am worried I cannot afford one. I would like to ask my care team what options are available.",
  selectedTopics: [],
  confidence: "some_parts_difficult",
};
export const T6_CLINICAL_NOTE =
  "The plan does not say how often or at what times to check your blood pressure, or what to do with the readings.";
export const T6_CLINICAL_Q = "How often and at what times should I check my blood pressure, and what should I do with the readings?";
export const T6_IDEAS = [
  sc("Insurance coverage", "Does my insurance cover a home blood pressure monitor?"),
  sc("Lower-cost monitor", "Is there a lower-cost blood pressure monitor you recommend?"),
  sc("Loaner monitor", "Does the clinic have a monitor I could borrow?"),
  sc("Other places to check", "Are there other places where I can get my blood pressure checked?"),
];
export function t6Raw(opts: { instructionIssue?: string } = {}): AiAnalysis {
  const issues: AiIssue[] = [
    issue({
      id: "issue-1",
      category: "equipment_cost",
      certainty: "PATIENT_STATED",
      evidenceSource: "patient_text",
      evidence: "I need a blood pressure monitor, but I am worried I cannot afford one",
      title: "Cost of a blood pressure monitor",
      questionForCareTeam: "Are there lower-cost ways to get a blood pressure monitor?",
      supportConditions: T6_IDEAS,
    }),
  ];
  if (opts.instructionIssue)
    issues.push(
      issue({
        id: "issue-2",
        category: "understanding_instructions",
        certainty: "PATIENT_STATED",
        evidenceSource: "patient_text",
        evidence: opts.instructionIssue,
        title: "Unsure how often to check",
        questionForCareTeam: T6_CLINICAL_Q,
      }),
    );
  return {
    carePlanSteps: [
      step("step-1", "Take your blood pressure medicine once a day.", "Take my blood pressure medicine once a day"),
      step("step-2", "Check your blood pressure at home.", "Check my blood pressure at home", T6_CLINICAL_NOTE),
    ],
    feasibilityIssues: issues,
    interactions: [],
    missingInformation: [{ stepId: "step-2", description: T6_CLINICAL_NOTE, question: T6_CLINICAL_Q }],
    questionsForCareTeam: [
      { text: "Are there lower-cost ways to get a blood pressure monitor?", relatedIssueIds: ["issue-1"] },
      { text: T6_CLINICAL_Q, relatedIssueIds: opts.instructionIssue ? ["issue-2"] : [] },
    ],
    patientReportedNoBarriers: false,
  };
}

/* ---- Dec1-T1: food pantry and the nutrition plan ---- */
export const T1_INPUT: GuardrailInput = {
  carePlan:
    "Take my diabetes medication every morning, check my blood sugar at home, follow the nutrition plan I discussed with my care team, and return for a follow-up visit next month.",
  lifeContext:
    "Taking my medication is manageable, and I already have what I need to check my blood sugar. The part I'm worried about is food. I rely on a food pantry for many of my groceries, so I don't always get to choose what foods are available. I already scheduled my follow-up appointment and can get there.",
  selectedTopics: [],
  confidence: "some_parts_difficult",
};
export const T1_IDEAS = [
  sc("Plan around pantry foods", "Can we go over how my nutrition plan could work with the kinds of foods I usually get from the pantry?"),
  sc("Nutrition specialist", "Could I meet with a nutrition specialist?"),
  sc("Food resources", "Can you help me find food resources?"),
];
export function t1Raw(): AiAnalysis {
  return {
    carePlanSteps: [
      step("step-1", "Take your diabetes medication every morning.", "Take my diabetes medication every morning"),
      step("step-2", "Check your blood sugar at home.", "check my blood sugar at home"),
      step("step-3", "Follow the nutrition plan you talked about with your care team.", "follow the nutrition plan I discussed with my care team"),
      step("step-4", "Return for a follow-up visit next month.", "return for a follow-up visit next month"),
    ],
    feasibilityIssues: [
      issue({
        id: "issue-1",
        category: "food_diet",
        certainty: "PATIENT_STATED",
        evidenceSource: "patient_text",
        evidence: "I rely on a food pantry for many of my groceries, so I don't always get to choose what foods are available",
        connectedStepIds: ["step-3"],
        title: "Following the nutrition plan with pantry food",
        questionForCareTeam: "Can we talk about how to follow my nutrition plan with the foods I'm able to get?",
        supportConditions: T1_IDEAS,
      }),
    ],
    interactions: [],
    missingInformation: [],
    questionsForCareTeam: [
      { text: "Can we talk about how to follow my nutrition plan with the foods I'm able to get?", relatedIssueIds: ["issue-1"] },
      { text: "Could I meet with a nutrition specialist to plan meals that fit what I can get?", relatedIssueIds: ["issue-1"] },
      { text: "Can you help me find food resources?", relatedIssueIds: ["issue-1"] },
    ],
    patientReportedNoBarriers: false,
  };
}

/* ---- Dec1-T5: transportation to physical therapy ---- */
export const T5_INPUT: GuardrailInput = {
  carePlan: "Go to physical therapy twice a week for six weeks.",
  lifeContext: "Getting to physical therapy is hard because the bus takes almost two hours and the fares add up.",
  selectedTopics: [],
  confidence: "some_parts_difficult",
};
export const T5_IDEAS = [
  sc("Ride assistance", "Is there a ride service that could take me to physical therapy?"),
  sc("Fare assistance", "Is there help paying bus or subway fares for my visits?"),
  sc("Closer location", "Is there a physical therapy location closer to my home?"),
  sc("Video visits", "Could some sessions be done as video visits?"),
];
export function t5Raw(): AiAnalysis {
  return {
    carePlanSteps: [step("step-1", "Go to physical therapy twice a week for six weeks.", "Go to physical therapy twice a week for six weeks")],
    feasibilityIssues: [
      issue({
        id: "issue-1",
        category: "transportation",
        certainty: "PATIENT_STATED",
        evidenceSource: "patient_text",
        evidence: "Getting to physical therapy is hard because the bus takes almost two hours and the fares add up",
        connectedStepIds: ["step-1"],
        title: "Getting to physical therapy",
        questionForCareTeam: "Is there any help with rides or transit costs for my appointments?",
        supportConditions: T5_IDEAS,
      }),
    ],
    interactions: [],
    missingInformation: [],
    questionsForCareTeam: [{ text: "Is there any help with rides or transit costs for my appointments?", relatedIssueIds: ["issue-1"] }],
    patientReportedNoBarriers: false,
  };
}
