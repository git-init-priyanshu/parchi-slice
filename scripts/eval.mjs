import { readFileSync } from "node:fs";

const SERVER_URL = process.env.EVAL_URL ?? "http://localhost:3000";
const SILENCE_BUDGET_MS = 2000;
const scenarios = JSON.parse(readFileSync(new URL("../lib/scenarios.json", import.meta.url)));

let passed = 0;
for (const scenario of scenarios) {
  const response = await fetch(`${SERVER_URL}/api/turn`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ transcript: scenario.transcript }),
  });
  const body = await response.json();
  if (!response.ok) {
    console.log(`ERROR ${scenario.id}: ${body.error}`);
    continue;
  }

  const actualAction = body.decision.action;
  const isPass = actualAction === scenario.expectedAction;
  if (isPass) passed += 1;
  const totalMs = Math.round(body.timingsMs.total);
  const slowNote = totalMs > SILENCE_BUDGET_MS ? " (over 2 s)" : "";
  console.log(
    `${isPass ? "PASS" : "FAIL"} ${scenario.id}: expected ${scenario.expectedAction}, got ${actualAction} ` +
      `[${body.classification.intent}, ${body.classification.confidence}] ${totalMs} ms${slowNote}`,
  );
}
console.log(`\n${passed}/${scenarios.length} passed`);
process.exitCode = passed === scenarios.length ? 0 : 1;
