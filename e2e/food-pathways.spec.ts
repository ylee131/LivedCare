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

test("food concern shows official NYC support pathways with one action each", async ({ page }) => {
  await toResults(page);
  const section = page.locator("#resources");
  await section.getByLabel(/ZIP code/).fill("10458");
  await section.getByRole("button", { name: /Find support/ }).click();

  const cards = section.locator("[data-pathway]");
  await expect(cards).toHaveCount(4);
  const expectCard = async (id: string, heading: string, action: RegExp, href: string) => {
    const card = section.locator(`[data-pathway="${id}"]`);
    await expect(card.getByRole("heading")).toHaveText(heading);
    await expect(card.getByRole("link", { name: action })).toHaveAttribute("href", href);
    await expect(card).toContainText("Official NYC resource");
    await expect(card).toContainText("Potentially relevant — eligibility not checked.");
    await expect(card).toContainText(/Why this may help/);
    await expect(card).toContainText(/Source: /);
  };
  await expectCard("food-help-nyc", "Find food near me", /Find food locations/, "https://finder.nyc.gov/foodhelp/");
  await expectCard("access-nyc-screener", "Help paying for groceries", /Check potential eligibility/, "https://access.nyc.gov/eligibility/");
  await expectCard("hra-partner-organizations", "Get help applying", /Find someone to help/, "https://www.nyc.gov/site/hra/partners/find-a-partner-organization.page");
  await expectCard("medicaid-social-care-network", "Medicaid-related food support", /Social Care Networks/, "https://www.nyc.gov/site/hra/help/social-care-network.page");
  await expect(section.locator('[data-pathway="medicaid-social-care-network"]')).toContainText("If you have Medicaid");
  await expect(section.locator('[data-pathway="hra-partner-organizations"]')).toContainText("Source: NYC Human Resources Administration");

  const text = (await section.innerText()).replace(/\s+/g, " ");
  expect(text).toContain("Find food locations near you using NYC's official food locator.");
  expect(text).not.toMatch(/Sample listing|bronxfoodhelp|Food Pantry Network|(?<!whether )you qualify|\bAPI\b|Socrata|dataset|kvhd/i);
  expect(text).not.toMatch(/\bverified\b|\bChecked\b/);
  await expect(section.getByText("Not sure where to start?").first()).toBeVisible();
});

test("if the support lookup fails, the patient sees a calm message and 211", async ({ page }) => {
  await toResults(page);
  await page.route("**/api/resources", (r) => r.fulfill({ status: 500, json: { error: "We couldn't look up resources. Please try again." } }));
  const section = page.locator("#resources");
  await section.getByLabel(/ZIP code/).fill("10458");
  await section.getByRole("button", { name: /Find support/ }).click();
  await expect(section.getByRole("alert")).toContainText(/couldn't look up resources/i);
  await expect(section.locator("#talk-211")).toBeVisible();
  await expect(section.locator("[data-pathway]")).toHaveCount(0);
});
