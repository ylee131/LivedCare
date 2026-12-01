import { expect, test } from "@playwright/test";
import { applyGuardrails } from "../src/lib/guardrails";
import { PATIENT_EXAMPLES } from "../src/lib/patient-examples";
import type { AiAnalysis } from "../src/lib/schema";

/**
 * Production regression: the model quotes only the food-pantry sentence and is
 * cautious ("POSSIBLE"). The guardrails must still recognise the stated food
 * difficulty, and the UI must show it as something the patient told us.
 */
const ex = PATIENT_EXAMPLES.find((e) => e.id === "type-2-diabetes")!;
const step = (id: string, action: string, sourceText: string) => ({ id, action, sourceText, isAmbiguous: false, clarificationNote: null });
const raw: AiAnalysis = {
  carePlanSteps: [
    step("step-1", "Take your diabetes medication every morning.", "Take my diabetes medication every morning"),
    step("step-2", "Check your blood sugar at home.", "check my blood sugar at home"),
    step("step-3", "Follow the nutrition plan you talked about with your care team.", "follow the nutrition plan I discussed with my care team"),
    step("step-4", "Return for a follow-up visit next month.", "return for a follow-up visit next month"),
  ],
  feasibilityIssues: [
    {
      id: "issue-1",
      category: "food_diet",
      certainty: "POSSIBLE",
      evidenceSource: "patient_text",
      evidence: "I rely on a food pantry for many of my groceries, so I don't always get to choose what foods are available",
      connectedStepIds: ["step-3"],
      title: "Following the nutrition plan with food pantry groceries",
      whyItMayMatter: "You may not always be able to choose foods that fit your nutrition plan.",
      questionForCareTeam: "Can we talk about how to follow my nutrition plan with the foods I can get from a food pantry?",
      supportConditions: [],
    },
  ],
  interactions: [],
  missingInformation: [],
  questionsForCareTeam: [{ text: "Can we talk about how to follow my nutrition plan with the foods I can get from a food pantry?", relatedIssueIds: ["issue-1"] }],
  patientReportedNoBarriers: false,
};

test("Type 2 diabetes: explicit food worry shows as “You told us” on the nutrition step only", async ({ page }) => {
  const guarded = applyGuardrails(raw, { carePlan: ex.carePlan, lifeContext: ex.lifeContext, selectedTopics: [], confidence: ex.confidence });
  await page.route("**/api/analyze", (r) => r.fulfill({ json: { ...guarded, source: "live", redactions: 0 } }));
  await page.goto("/check?example=type-2-diabetes");
  await expect(page.getByText(/Before you continue|What did your care team recommend\?/).first()).toBeVisible();
  const intro = page.getByRole("button", { name: /I understand/ });
  if (await intro.isVisible()) await intro.click();
  await page.getByRole("button", { name: /^Continue/ }).click();
  await page.getByRole("button", { name: /Prepare my/ }).click();
  await expect(page.locator("#summary")).toBeVisible();

  const status = (id: string) => page.locator(`#step-${id} article > p`).first();
  await expect(status("step-1")).toHaveText(/Looks workable/i);
  await expect(status("step-2")).toHaveText(/Looks workable/i);
  await expect(status("step-3")).toHaveText(/Worth discussing/i);
  await expect(status("step-4")).toHaveText(/Looks workable/i);
  await expect(page.locator("#step-step-3 article")).toContainText("(You told us)");
  for (const other of ["step-1", "step-2", "step-4"]) await expect(page.locator(`#step-${other} article`)).not.toContainText("Food");

  const summary = page.locator("#summary");
  await expect(summary).toContainText(/Things I said may be difficult/i);
  await expect(summary).toContainText("Food or diet: “I rely on a food pantry for many of my groceries");
  await expect(summary).not.toContainText("None listed");
  await expect(page.locator("#ask")).toContainText("food pantry");
  await expect(page.locator("#resources")).toContainText("Food");
  await expect(page.locator("#resources")).not.toContainText(/Medication cost|Transportation|Work or scheduling/);
});
