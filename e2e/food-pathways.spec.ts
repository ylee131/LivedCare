import { expect, test, type Page } from "@playwright/test";
import { applyGuardrails } from "../src/lib/guardrails";
import { PATIENT_EXAMPLES } from "../src/lib/patient-examples";
import type { AiAnalysis } from "../src/lib/schema";

/**
 * Food concern → action-oriented official NYC pathways.
 * The analysis is mocked; the resource lookup is the real /api/resources.
 */
const ex = PATIENT_EXAMPLES.find((e) => e.id === "type-2-diabetes")!;
const raw: AiAnalysis = {
  carePlanSteps: [
    { id: "step-1", action: "Follow the nutrition plan you talked about with your care team.", sourceText: "follow the nutrition plan I discussed with my care team", isAmbiguous: false, clarificationNote: null },
  ],
  feasibilityIssues: [
    {
      id: "issue-1",
      category: "food_diet",
      certainty: "PATIENT_STATED",
      evidenceSource: "patient_text",
      evidence: "I rely on a food pantry for many of my groceries, so I don't always get to choose what foods are available",
      connectedStepIds: ["step-1"],
      title: "Food pantry groceries",
      // Model-written resource text: must never reach the resource section.
      whyItMayMatter: "The Bronx Community Food Pantry Network can help. Visit bronxfoodhelp.org. You qualify for SNAP.",
      questionForCareTeam: "Can we talk about how to follow my nutrition plan with the foods I can get from a food pantry?",
      supportConditions: [],
    },
  ],
  interactions: [],
  missingInformation: [],
  questionsForCareTeam: [{ text: "Can we talk about how to follow my nutrition plan with the foods I can get from a food pantry?", relatedIssueIds: ["issue-1"] }],
  patientReportedNoBarriers: false,
};

async function toResults(page: Page) {
  const guarded = applyGuardrails(raw, { carePlan: ex.carePlan, lifeContext: ex.lifeContext, selectedTopics: [], confidence: ex.confidence });
  await page.route("**/api/analyze", (r) => r.fulfill({ json: { ...guarded, source: "live", redactions: 0 } }));
  await page.goto("/check?example=type-2-diabetes");
  await expect(page.getByText(/Before you continue|What did your care team recommend\?/).first()).toBeVisible();
  const intro = page.getByRole("button", { name: /I understand/ });
  if (await intro.isVisible()) await intro.click();
  await page.getByRole("button", { name: /^Continue/ }).click();
  await page.getByRole("button", { name: /Prepare my/ }).click();
  await expect(page.locator("#resources")).toBeVisible();
}

test("food concern: three distinct first options, more behind the expansion, same providers in the summary", async ({ page }) => {
  await toResults(page);
  const sent: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("/api/resources")) sent.push(req.postData() ?? "");
  });
  const section = page.locator("#resources");
  await section.getByLabel(/ZIP code/).fill("10458");
  await section.getByRole("button", { name: /Find support/ }).click();

  // Only the ZIP, concern types, and fixed topic ids are sent — never the patient's words.
  await expect(section.locator('[data-pathway][data-placement="primary"]')).toHaveCount(3);
  expect(sent).toHaveLength(1);
  expect(Object.keys(JSON.parse(sent[0])).sort()).toEqual(["categories", "signals", "zip"]);
  expect(sent[0]).not.toMatch(/pantry|groceries|diabetes/i);

  const primary = section.locator('[data-pathway][data-placement="primary"]');
  await expect(primary.nth(0)).toHaveAttribute("data-pathway", "nyc-food-help");
  await expect(primary.nth(1)).toHaveAttribute("data-pathway", "lemontree-food-navigation");
  await expect(primary.nth(2)).toHaveAttribute("data-pathway", "nyc-snap");
  await expect(section.getByText(/These are optional\. If your main question is how to make the food plan work/)).toBeVisible();

  const card = section.locator('[data-pathway="nyc-food-help"]');
  await expect(card.getByRole("heading")).toHaveText("Find free food");
  await expect(card.getByRole("link", { name: /Find free food locations/ })).toHaveAttribute("href", "https://finder.nyc.gov/foodhelp/");
  await expect(card).toContainText("Official NYC resource");
  await expect(card).toContainText("Potentially relevant — eligibility not checked.");
  await expect(card).toContainText("Source information reviewed December 1, 2026");
  await expect(section.locator('[data-pathway="lemontree-food-navigation"]')).toContainText("Nonprofit organization");
  await expect(section.locator('[data-pathway="lemontree-food-navigation"]')).toContainText("Help from a person");

  // Further options stay behind "More options", including conditional Medicaid information.
  const more = section.locator('[data-pathway][data-placement="more"]');
  await expect(more.first()).toBeHidden();
  await section.getByText(/^More options/).click();
  await expect(section.locator('[data-pathway="ny-social-care-networks"]')).toContainText("If you have Medicaid");
  await expect(section.locator('[data-pathway="glwd-meals"]')).toHaveCount(0);

  const text = (await section.innerText()).replace(/\s+/g, " ");
  expect(text).not.toMatch(/Sample listing|bronxfoodhelp|Food Pantry Network|(?<!whether )you qualify|\bAPI\b|Socrata|dataset|kvhd|near you/i);
  expect(text).not.toMatch(/\bverified\b|\bChecked\b/);
  await expect(section.locator('[data-fallback="nyc311-general-navigation"]')).toBeVisible();

  // The printable summary lists the same first-screen providers, once each.
  const summaryIds = await page.locator("#summary [data-summary-pathways] [data-pathway]").evaluateAll((els) => els.map((e) => e.getAttribute("data-pathway")));
  expect(summaryIds).toEqual(["nyc-food-help", "lemontree-food-navigation", "nyc-snap"]);
  await expect(page.locator("#summary")).toContainText("portal.311.nyc.gov");
});

test("if the support lookup fails, the patient sees a calm message and NYC311", async ({ page }) => {
  await toResults(page);
  await page.route("**/api/resources", (r) => r.fulfill({ status: 500, json: { error: "We couldn't look up resources. Please try again." } }));
  const section = page.locator("#resources");
  await section.getByLabel(/ZIP code/).fill("10458");
  await section.getByRole("button", { name: /Find support/ }).click();
  await expect(section.getByRole("alert")).toContainText(/couldn't look up resources/i);
  await expect(section.locator('[data-fallback="nyc311-general-navigation"]')).toBeVisible();
  await expect(section.locator("[data-pathway]")).toHaveCount(0);
});
