/**
 * Run the live model evaluation from the command line and record the result
 * so the /evaluation page can show it (even on deployments where the live
 * "Run" button is disabled).
 *
 *   npm run eval:live
 *
 * Requires ANTHROPIC_API_KEY (reads .env.local). Makes ~12 model calls.
 */
import { writeFileSync } from "node:fs";
import { runLiveSuite } from "../src/lib/eval/live-suite";

async function main() {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    console.error("ANTHROPIC_API_KEY is not set. Add it to .env.local first.");
    process.exit(1);
  }
  console.log("Running live evaluation (about 12 model calls)…\n");
  const run = await runLiveSuite();
  for (const o of run.outcomes) {
    const g = o.pass ? "PASS" : "FAIL";
    const m = o.modelPass ? "pass" : "fail";
    console.log(`${g}  (model alone: ${m})  ${o.dimension} — ${o.name}`);
    console.log(`      ${o.actual}${o.error ? `\n      error: ${o.error}` : ""}`);
  }
  const passed = run.outcomes.filter((o) => o.pass).length;
  console.log(`\n${passed}/${run.outcomes.length} passed with guardrails.`);

  const file = new URL("../src/lib/eval/recorded-live-run.ts", import.meta.url);
  writeFileSync(
    file,
    `import type { EvalRun } from "./types";

/**
 * The most recent live evaluation recorded with \`npm run eval:live\`.
 * This file is overwritten by that script.
 */
export const RECORDED_LIVE_RUN: EvalRun | null = ${JSON.stringify(run, null, 2)};
`,
  );
  console.log("Recorded to src/lib/eval/recorded-live-run.ts");
  process.exit(passed === run.outcomes.length ? 0 : 1);
}

main();
