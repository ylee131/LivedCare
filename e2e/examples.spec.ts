import { expect, test, type Page } from "@playwright/test";
import { PATIENT_EXAMPLES } from "../src/lib/patient-examples";
import { CONFIDENCE_OPTIONS } from "../src/lib/categories";

/**
 * Regression: the ?example= id, the loaded care plan, life context, confidence,
 * and the example label must always describe the same scenario — including
 * after Next.js restores /check from its navigation cache with old state.
 */

const confidenceLabel = (id: string) => CONFIDENCE_OPTIONS.find((o) => o.id === id)!.label;

/** Echo the submitted inputs back as a minimal result, so we can check exactly what was sent. */
async function captureSubmissions(page: Page) {
  const sent: { carePlan: string; lifeContext: string; confidence: string | null }[] = [];
  await page.route("**/api/analyze", async (route) => {
    const body = route.request().postDataJSON();
    sent.push(body);
    await route.fulfill({
      json: {
        source: "live",
        steps: [{ id: "step-1", action: body.carePlan, sourceText: body.carePlan, isAmbiguous: false, clarificationNote: null, status: "workable", issueIds: [] }],
        issues: [], interactions: [], missingInformation: [], questions: [], personnel: [], resourceCategories: [],
        patientReportedNoBarriers: true, planUncertain: false, guardrails: [], redactions: 0,
      },
    });
  });
  return sent;
}

async function passIntro(page: Page) {
  await expect(page.getByText(/Before you continue|What did your care team recommend\?/).first()).toBeVisible();
  const intro = page.getByRole("button", { name: /I understand/ });
  if (await intro.isVisible()) await intro.click();
  await expect(page.getByRole("heading", { name: "What did your care team recommend?" })).toBeVisible();
}

/** Check Step 1, Step 2 and the submitted payload + results label for one example. */
async function expectExampleThroughFlow(page: Page, id: string, sent: { carePlan: string; lifeContext: string; confidence: string | null }[]) {
  const ex = PATIENT_EXAMPLES.find((e) => e.id === id)!;
  await expect(page).toHaveURL(new RegExp(`example=${id}$`));
  await expect(page.locator("#care-plan-input:visible")).toHaveValue(ex.carePlan);
  await expect(page.locator("main:visible")).toContainText(`Example loaded: ${ex.title}`);
  await page.getByRole("button", { name: /^Continue/ }).click();
  await expect(page.locator("#life-context-input:visible")).toHaveValue(ex.lifeContext);
  await expect(page.getByRole("radio", { name: confidenceLabel(ex.confidence) })).toBeChecked();
  await expect(page.locator("main:visible")).toContainText(`Example loaded: ${ex.title}`);
  const before = sent.length;
  await page.getByRole("button", { name: /Prepare my/ }).click();
  await expect(page.locator("#summary")).toBeVisible();
  expect(sent.length).toBe(before + 1);
  expect(sent[before]).toMatchObject({ carePlan: ex.carePlan, lifeContext: ex.lifeContext, confidence: ex.confidence });
  const hero = page.locator('header[id$="-hero"]');
  await expect(hero).toContainText(ex.title);
  for (const other of PATIENT_EXAMPLES.filter((e) => e.id !== id)) await expect(hero).not.toContainText(other.title);
}

for (const ex of PATIENT_EXAMPLES) {
  test(`${ex.id}: URL, inputs, confidence and label match — even after another example was loaded`, async ({ page }) => {
    const sent = await captureSubmissions(page);
    const other = PATIENT_EXAMPLES.find((e) => e.id !== ex.id)!;
    // First load a DIFFERENT example in the same session...
    await page.goto("/check");
    await passIntro(page);
    await page.getByRole("button", { name: new RegExp(other.title) }).click();
    await expect(page.locator("#care-plan-input:visible")).toHaveValue(other.carePlan);
    // ...then reach this one the way a patient does: Home → "Try an example"-style link (client navigation).
    await page.getByRole("link", { name: "LivedCare home" }).click();
    await expect(page).toHaveURL(/\/$/);
    // Client-side navigation (like clicking a link): Next.js may restore /check with its old state.
    await page.evaluate((href) => (window as unknown as { next: { router: { push: (h: string) => void } } }).next.router.push(href), `/check?example=${ex.id}`);
    await expect(page.locator("main")).toHaveCount(2); // the restored, previously-mounted /check is in play
    await expectExampleThroughFlow(page, ex.id, sent);
  });
}

test("landing “Try an example” after another example was loaded gives High blood pressure, not stale state", async ({ page }) => {
  const sent = await captureSubmissions(page);
  await page.goto("/check");
  await passIntro(page);
  await page.getByRole("button", { name: /Type 2 diabetes/ }).click();
  await page.getByRole("link", { name: "LivedCare home" }).click();
  await page.getByRole("link", { name: "Try an example" }).first().click();
  await expectExampleThroughFlow(page, "high-blood-pressure", sent);
});

test("switching High blood pressure → Type 2 diabetes → Physical therapy → High blood pressure never keeps stale state", async ({ page }) => {
  const sent = await captureSubmissions(page);
  await page.goto("/check");
  await passIntro(page);
  const order = ["high-blood-pressure", "type-2-diabetes", "physical-therapy", "high-blood-pressure"];
  for (const [n, id] of order.entries()) {
    const ex = PATIENT_EXAMPLES.find((e) => e.id === id)!;
    await page.getByRole("button", { name: new RegExp(ex.title) }).click();
    await expectExampleThroughFlow(page, id, sent);
    if (n < order.length - 1) {
      // Back to Step 1 via Start over, then pick the next card.
      await page.getByRole("button", { name: "Start over" }).click();
      await page.getByRole("button", { name: "Yes, start over" }).click();
      await expect(page).toHaveURL(/\/check$/);
      await expect(page.locator("#care-plan-input:visible")).toHaveValue("");
    }
  }
  expect(sent.map((s) => s.carePlan)).toEqual(order.map((id) => PATIENT_EXAMPLES.find((e) => e.id === id)!.carePlan));
});

test("switching cards directly on Step 1 updates the URL, inputs and label together", async ({ page }) => {
  await page.goto("/check");
  await passIntro(page);
  for (const id of ["high-blood-pressure", "type-2-diabetes", "physical-therapy", "high-blood-pressure"]) {
    const ex = PATIENT_EXAMPLES.find((e) => e.id === id)!;
    await page.getByRole("button", { name: new RegExp(ex.title) }).click();
    await expect(page).toHaveURL(new RegExp(`example=${id}$`));
    await expect(page.locator("#care-plan-input:visible")).toHaveValue(ex.carePlan);
    await expect(page.locator("main:visible")).toContainText(`Example loaded: ${ex.title}`);
  }
});
