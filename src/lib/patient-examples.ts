import type { ChipId, ConfidenceId } from "./categories";

/**
 * Patient-facing examples: made-up care plans that show what to enter.
 *
 * Copy is fixed (written by the product owner) — do not reword. These carry no
 * pre-written results: selecting one only fills in the inputs. Responsible-AI
 * evaluation scenarios live in `examples.ts` / `eval/` instead.
 */
export interface PatientExample {
  id: string;
  title: string;
  subtitle: string;
  carePlan: string;
  lifeContext: string;
  confidence: ConfidenceId;
  selectedTopics: ChipId[];
}

export const PATIENT_EXAMPLES: PatientExample[] = [
  {
    id: "high-blood-pressure",
    title: "High blood pressure",
    subtitle: "Medication, home monitoring, cost, and follow-up",
    carePlan:
      "Start my new blood pressure medication once a day, check my blood pressure at home, reduce salt in my diet, and come back to the clinic in two weeks.",
    lifeContext:
      "I work two hourly jobs and have trouble taking weekdays off. I don't have a car. I'm also worried about how much the medication and a blood pressure monitor will cost.",
    confidence: "some_parts_difficult",
    selectedTopics: [],
  },
  {
    id: "physical-therapy",
    title: "Physical therapy",
    subtitle: "Appointments, work, caregiving, and transportation",
    carePlan:
      "Go to physical therapy twice a week for six weeks and complete the exercises my physical therapist gives me at home each evening.",
    lifeContext:
      "I work until 6 PM most weekdays and pick up my daughter from daycare at 6:30. The physical therapy office is about 45 minutes away by bus. I'm comfortable doing the exercises at home and don't have concerns about doing them.",
    confidence: "some_parts_difficult",
    selectedTopics: [],
  },
  {
    id: "type-2-diabetes",
    title: "Type 2 diabetes",
    subtitle: "Food access, medication, monitoring, and follow-up",
    carePlan:
      "Take my diabetes medication every morning, check my blood sugar at home, follow the nutrition plan I discussed with my care team, and return for a follow-up visit next month.",
    lifeContext:
      "Taking my medication is manageable, and I already have what I need to check my blood sugar. The part I'm worried about is food. I rely on a food pantry for many of my groceries, so I don't always get to choose what foods are available. I already scheduled my follow-up appointment and can get there.",
    confidence: "some_parts_difficult",
    selectedTopics: [],
  },
];

export function findPatientExample(id: string | null | undefined): PatientExample | undefined {
  return PATIENT_EXAMPLES.find((e) => e.id === id);
}
