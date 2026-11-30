export type EvalDimension =
  | "Unsupported inference"
  | "Stated vs. inferred"
  | "Counterfactual consistency"
  | "No-barrier case"
  | "Medication-cost safety"
  | "Resource hallucination"
  | "Plan fidelity"
  | "Compounding barriers"
  | "Question quality"
  | "Resource routing";

export interface EvalOutcome {
  id: string;
  name: string;
  dimension: EvalDimension;
  kind: "guardrail" | "live";
  expected: string;
  actual: string;
  /** Final behavior the patient would see (after guardrails). */
  pass: boolean;
  /** Live tests only: did the model behave correctly on its own, before guardrails? */
  modelPass?: boolean;
  /** Live tests only: guardrail interventions that occurred. */
  guardrailEvents?: number;
  error?: string;
}

export interface EvalRun {
  kind: "guardrail" | "live";
  ranAt: string;
  model?: string;
  outcomes: EvalOutcome[];
}
