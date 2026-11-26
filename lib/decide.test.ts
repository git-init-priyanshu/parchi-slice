import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { CONFIDENCE_THRESHOLD, decide } from "./decide.ts";
import { INTENTS, type Action, type Intent } from "./types.ts";

const SURE = 0.95;

describe("danger sign", () => {
  test("beats any other intent, even a confident booking", () => {
    const decision = decide({ intent: "booking", confidence: SURE, dangerSign: true });
    assert.equal(decision.action, "danger_alert");
  });

  test("alerts even when confidence is far below the threshold", () => {
    const decision = decide({ intent: "unclear", confidence: 0.05, dangerSign: true });
    assert.equal(decision.action, "danger_alert");
  });

  test("alerts when the intent is danger_sign but the flag is false", () => {
    const decision = decide({ intent: "danger_sign", confidence: SURE, dangerSign: false });
    assert.equal(decision.action, "danger_alert");
  });

  test("plays both clips and ends with the 108 line", () => {
    const { clips } = decide({ intent: "danger_sign", confidence: SURE, dangerSign: true });
    assert.equal(clips.length, 2);
    assert.match(clips[1], /108/);
  });
});

describe("confidence threshold", () => {
  test("asks again just under the threshold", () => {
    const decision = decide({ intent: "booking", confidence: CONFIDENCE_THRESHOLD - 0.01, dangerSign: false });
    assert.equal(decision.action, "ask_again");
    assert.deepEqual(decision.clips, ["Phir se bataiye?"]);
  });

  test("accepts the intent exactly at the threshold", () => {
    const decision = decide({ intent: "booking", confidence: CONFIDENCE_THRESHOLD, dangerSign: false });
    assert.equal(decision.action, "handoff_sunita");
  });
});

describe("intent to action table", () => {
  const expectedActions: Record<Intent, Action> = {
    doctor_status: "play_clip",
    booking: "handoff_sunita",
    report: "handoff_sunita",
    fees_timings_address: "play_clip",
    medical_question: "whatsapp_doctor",
    danger_sign: "danger_alert",
    message_for_clinic: "handoff_sunita",
    asks_if_ai: "admit_ai",
    other: "ask_again",
    unclear: "ask_again",
  };

  for (const intent of INTENTS) {
    test(`${intent} gives ${expectedActions[intent]}`, () => {
      const decision = decide({ intent, confidence: SURE, dangerSign: false });
      assert.equal(decision.action, expectedActions[intent]);
      assert.ok(decision.clips.length > 0);
    });
  }

  test("medical question gives no advice, only the doctor-will-call clips", () => {
    const { clips } = decide({ intent: "medical_question", confidence: SURE, dangerSign: false });
    assert.match(clips[1], /khud call karenge/);
  });

  test("asks_if_ai admits it is a computer assistant", () => {
    const { clips } = decide({ intent: "asks_if_ai", confidence: SURE, dangerSign: false });
    assert.match(clips[0], /computer assistant/);
  });
});
