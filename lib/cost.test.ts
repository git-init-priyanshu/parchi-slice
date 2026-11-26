import assert from "node:assert/strict";
import { test } from "node:test";
import { USD_TO_INR, turnCostInr } from "./cost.ts";

test("speech-to-text costs 0.49 rupees for one minute", () => {
  assert.equal(turnCostInr(60, 0, 0).stt, 0.49);
});

test("speech-to-text is billed in proportion to audio length", () => {
  assert.ok(Math.abs(turnCostInr(3, 0, 0).stt - 0.0245) < 1e-9);
});

test("model cost uses 0.10 and 0.50 dollars per million tokens", () => {
  const { model } = turnCostInr(0, 1_000_000, 1_000_000);
  assert.ok(Math.abs(model - 0.6 * USD_TO_INR) < 1e-9);
});

test("a typed scenario costs only the model", () => {
  const cost = turnCostInr(0, 400, 40);
  assert.equal(cost.stt, 0);
  assert.equal(cost.total, cost.model);
});

test("total is speech-to-text plus model", () => {
  const cost = turnCostInr(5, 400, 40);
  assert.ok(Math.abs(cost.total - (cost.stt + cost.model)) < 1e-12);
});
