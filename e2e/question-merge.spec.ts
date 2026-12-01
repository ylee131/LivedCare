import { expect, test, type Page } from "@playwright/test";
import { t5Raw, T5_INPUT } from "../src/lib/eval/dec1-fixtures";
import { applyGuardrails } from "../src/lib/guardrails";

/**
 * Dec1-T5 through the real guardrails and the real results page: a broad generated
 * question merges into the patient's picks; deselection, counts, and the summary agree.
 */
const BROAD = "Is there any help with rides or transit costs for my appointments?";
const RIDE = "Is there a ride service that could take me to physical therapy?";
const FARE = "Is there help paying bus or subway fares for my visits?";
const CLOSER = "Is there a physical therapy location closer to my home?";
const VIDEO = "Could some sessions be done as video visits?";

async function toResults(page: Page) {
  const guarded = applyGuardrails(t5Raw(), T5_INPUT);
  await page.route("**/api/analyze", (r) => r.fulfill({ json: { ...guarded, source: "live", redactions: 0 } }));
  await page.goto("/check?example=physical-therapy");
  await expect(page.getByText(/Before you continue|What did your care team recommend\?/).first()).toBeVisible();
  const intro = page.getByRole("button", { name: /I understand/ });
  if (await intro.isVisible()) await intro.click();
  await page.getByRole("button", { name: /^Continue/ }).click();
  await page.getByRole("button", { name: /Prepare my/ }).click();
  await expect(page.locator("#workable")).toBeVisible();
}

const idea = (page: Page, label: string) => page.locator("#workable").getByRole("button", { name: new RegExp(label) });
const checked = (page: Page) =>
  page.locator("#ask label").filter({ has: page.locator("input:checked") }).locator("span.min-w-0");
const summary = (page: Page) => page.locator("#summary [data-summary-questions] li");

async function expectConsistent(page: Page, texts: string[]) {
  await expect(checked(page)).toHaveText(texts);
  await expect(summary(page)).toHaveText(texts);
  await expect(page.locator('section[aria-labelledby="next-title"]')).toContainText(`${texts.length} ${texts.length === 1 ? "question" : "questions"} ready`);
}

test("picked ideas absorb a covered generated question; deselection and counts stay consistent", async ({ page }) => {
  await toResults(page);
  await expect(checked(page)).toContainText([BROAD]); // before any picks, the generated question is there

  for (const l of ["Ride assistance", "Fare assistance", "Closer location", "Video visits"]) await idea(page, l).click();
  await expectConsistent(page, [RIDE, FARE, CLOSER, VIDEO]);
  await expect(page.locator("#ask")).not.toContainText(BROAD);

  // Uncheck one; re-toggling another idea doesn't bring it back or duplicate anything.
  await page.locator("#ask label").filter({ hasText: CLOSER }).click();
  await expectConsistent(page, [RIDE, FARE, VIDEO]);
  for (let n = 0; n < 4; n++) await idea(page, "Video visits").click();
  await expectConsistent(page, [RIDE, FARE, VIDEO]);
  await expect(page.locator("#ask").getByText(VIDEO)).toHaveCount(1);

  // Removing the fare idea leaves part of the broad question uncovered, so it returns.
  await idea(page, "Fare assistance").click();
  await expect(page.locator("#ask")).toContainText(BROAD);
  await expect(summary(page)).toContainText([BROAD]);
  await expect(summary(page)).not.toContainText([CLOSER]);
});
