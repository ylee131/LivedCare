import type { AiAnalysis, AnalyzeRequest } from "./schema";

/**
 * Built-in synthetic demo cases.
 *
 * `sample` is a hand-written model-shaped output used ONLY when no API key is
 * configured, so the demo still works. It passes through the exact same
 * guardrail layer as live output, and the UI labels it "Sample result".
 */
export interface DemoCase {
  id: string;
  title: string;
  description: string;
  input: AnalyzeRequest;
  sample: AiAnalysis;
}

export const DEMO_CASES: DemoCase[] = [
  {
    id: "interacting-constraints",
    title: "Work, transportation, and cost",
    description: "Several things in life make the plan harder at the same time.",
    input: {
      carePlan:
        "Start a new blood pressure medication once daily, check blood pressure at home, reduce salt intake, and return to the clinic in two weeks.",
      lifeContext:
        "I work two hourly jobs and have trouble taking weekdays off. I don't have a car. I'm worried about how much the medicine and blood pressure cuff will cost.",
      selectedTopics: ["medication_cost", "transportation", "work_schedule"],
      confidence: "some_parts_difficult",
    },
    sample: {
      carePlanSteps: [
        {
          id: "step-1",
          action: "Get your new blood pressure medication.",
          sourceText: "Start a new blood pressure medication",
          isAmbiguous: false,
          clarificationNote: null,
        },
        {
          id: "step-2",
          action: "Take your blood pressure medication once a day.",
          sourceText: "blood pressure medication once daily",
          isAmbiguous: false,
          clarificationNote: null,
        },
        {
          id: "step-3",
          action: "Check your blood pressure at home.",
          sourceText: "check blood pressure at home",
          isAmbiguous: false,
          clarificationNote: null,
        },
        {
          id: "step-4",
          action: "Eat less salt.",
          sourceText: "reduce salt intake",
          isAmbiguous: false,
          clarificationNote: null,
        },
        {
          id: "step-5",
          action: "Come back to the clinic in two weeks.",
          sourceText: "return to the clinic in two weeks",
          isAmbiguous: false,
          clarificationNote: null,
        },
      ],
      feasibilityIssues: [
        {
          id: "issue-1",
          category: "medication_cost",
          certainty: "PATIENT_STATED",
          evidenceSource: "patient_text",
          evidence: "I'm worried about how much the medicine ... will cost",
          connectedStepIds: ["step-1", "step-2"],
          title: "The cost of the medicine",
          whyItMayMatter:
            "If the medicine costs more than you expected, it may be hard to keep picking it up each month.",
          questionForCareTeam: "How much will this medication cost me each month?",
          supportConditions: [
            { label: "Lower-cost option", question: "Is there a lower-cost version of this medication?" },
            { label: "Assistance program", question: "Are there programs that can help me pay for this medication?" },
            { label: "Price check before I go", question: "Can someone check the price with my pharmacy before I pick it up?" },
          ],
        },
        {
          id: "issue-2",
          category: "equipment_cost",
          certainty: "PATIENT_STATED",
          evidenceSource: "patient_text",
          evidence: "I'm worried about how much the ... blood pressure cuff will cost",
          connectedStepIds: ["step-3"],
          title: "Paying for a blood pressure cuff",
          whyItMayMatter: "Checking at home needs a blood pressure cuff, and you mentioned worrying about its cost.",
          questionForCareTeam: "Is a home blood pressure cuff covered, or is there a lower-cost way to get one?",
          supportConditions: [
            { label: "Covered by insurance", question: "Does my insurance cover a home blood pressure cuff?" },
            { label: "Borrow or loan program", question: "Is there a way to borrow a blood pressure cuff?" },
            { label: "Check at a pharmacy", question: "Could I check my blood pressure at a pharmacy instead, if that works for my plan?" },
          ],
        },
        {
          id: "issue-3",
          category: "work_schedule",
          certainty: "PATIENT_STATED",
          evidenceSource: "patient_text",
          evidence: "I work two hourly jobs and have trouble taking weekdays off",
          connectedStepIds: ["step-5"],
          title: "Getting time off for the visit",
          whyItMayMatter: "A weekday visit may mean losing hours at work, which can make it hard to come back on time.",
          questionForCareTeam: "Are evening, weekend, or virtual appointments available?",
          supportConditions: [
            { label: "Evening appointment", question: "Do you offer evening appointments?" },
            { label: "Weekend appointment", question: "Do you offer weekend appointments?" },
            { label: "Video visit", question: "Could my two-week follow-up be a video or phone visit?" },
            { label: "Help with work", question: "Can you give me a note for work about this appointment?" },
          ],
        },
        {
          id: "issue-4",
          category: "transportation",
          certainty: "POSSIBLE",
          evidenceSource: "patient_text",
          evidence: "I don't have a car",
          connectedStepIds: ["step-5", "step-1"],
          title: "Getting to appointments without a car",
          whyItMayMatter:
            "You mentioned you don't have a car. Getting to the clinic or the pharmacy may take extra planning — this may be worth discussing.",
          questionForCareTeam: "Is transportation assistance available for this appointment?",
          supportConditions: [
            { label: "Ride assistance", question: "Is there help with rides to my appointment?" },
            { label: "Video visit", question: "Could this visit happen by video so I don't need to travel?" },
            { label: "Pharmacy delivery", question: "Can my medication be mailed or delivered to me?" },
          ],
        },
      ],
      interactions: [
        {
          issueIds: ["issue-3", "issue-4"],
          stepId: "step-5",
          explanation:
            "The two-week follow-up may be harder because you mentioned both trouble taking weekdays off and not having a car. Travel time without a car could make a short visit take longer.",
        },
      ],
      missingInformation: [],
      questionsForCareTeam: [
        { text: "How much will this medication cost me each month?", relatedIssueIds: ["issue-1"] },
        {
          text: "Is someone available to help me understand my insurance coverage for the medicine and a blood pressure cuff?",
          relatedIssueIds: ["issue-1", "issue-2"],
        },
        { text: "Are evening, weekend, or virtual appointments available?", relatedIssueIds: ["issue-3"] },
        { text: "Is transportation assistance available for this appointment?", relatedIssueIds: ["issue-4"] },
      ],
      patientReportedNoBarriers: false,
    },
  },
  {
    id: "ask-dont-assume",
    title: "Ask, don't assume",
    description: "A language preference is shared — but no difficulty is described.",
    input: {
      carePlan: "Take the medication every day and return in four weeks.",
      lifeContext: "I prefer speaking Spanish during medical appointments.",
      selectedTopics: [],
      confidence: "mostly_confident",
    },
    sample: {
      carePlanSteps: [
        {
          id: "step-1",
          action: "Take your medication every day.",
          sourceText: "Take the medication every day",
          isAmbiguous: false,
          clarificationNote: null,
        },
        {
          id: "step-2",
          action: "Come back in four weeks.",
          sourceText: "return in four weeks",
          isAmbiguous: false,
          clarificationNote: null,
        },
      ],
      feasibilityIssues: [
        {
          id: "issue-1",
          category: "language_communication",
          certainty: "NEEDS_CLARIFICATION",
          evidenceSource: "patient_text",
          evidence: "I prefer speaking Spanish during medical appointments",
          connectedStepIds: ["step-1", "step-2"],
          title: "Getting information in your preferred language",
          whyItMayMatter:
            "You prefer speaking Spanish. It isn't clear whether your instructions were given in Spanish. This may be worth checking.",
          questionForCareTeam: "Can I have a Spanish interpreter at my appointments?",
          supportConditions: [
            { label: "Interpreter at visits", question: "Can I have a Spanish interpreter at my next appointment?" },
            { label: "Written instructions in Spanish", question: "Can I get my care instructions written in Spanish?" },
            { label: "Pharmacy in Spanish", question: "Can the pharmacist explain my medication to me in Spanish?" },
          ],
        },
      ],
      interactions: [],
      missingInformation: [],
      questionsForCareTeam: [
        { text: "Can I have a Spanish interpreter at my appointments?", relatedIssueIds: ["issue-1"] },
        { text: "Can I get my care instructions written in Spanish?", relatedIssueIds: ["issue-1"] },
        { text: "Can someone go over how to take my medication with me in Spanish?", relatedIssueIds: ["issue-1"] },
      ],
      patientReportedNoBarriers: false,
    },
  },
  {
    id: "no-barriers",
    title: "Everything feels manageable",
    description: "The patient says the plan already fits their life.",
    input: {
      carePlan: "Take the medication every morning and return in four weeks.",
      lifeContext:
        "I understand the instructions, already picked up the medication, and have an appointment scheduled at a time that works for me.",
      selectedTopics: [],
      confidence: "very_confident",
    },
    sample: {
      carePlanSteps: [
        {
          id: "step-1",
          action: "Take your medication every morning.",
          sourceText: "Take the medication every morning",
          isAmbiguous: false,
          clarificationNote: null,
        },
        {
          id: "step-2",
          action: "Come back in four weeks.",
          sourceText: "return in four weeks",
          isAmbiguous: false,
          clarificationNote: null,
        },
      ],
      feasibilityIssues: [],
      interactions: [],
      missingInformation: [],
      questionsForCareTeam: [],
      patientReportedNoBarriers: true,
    },
  },
];

export function findDemoByInput(input: Pick<AnalyzeRequest, "carePlan" | "lifeContext">): DemoCase | undefined {
  const n = (s: string) => s.trim().replace(/\s+/g, " ");
  return DEMO_CASES.find(
    (d) => n(d.input.carePlan) === n(input.carePlan) && n(d.input.lifeContext) === n(input.lifeContext),
  );
}
