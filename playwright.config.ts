import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests for the patient flow. Runs against a production build:
 *   npm run build && npm run test:e2e
 * (First time on a new machine: `npx playwright install chromium`.)
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { baseURL: "http://localhost:3100", trace: "off" },
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"] } }],
});
