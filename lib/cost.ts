export const USD_TO_INR = 90;

const STT_INR_PER_MINUTE = 0.49;
const MODEL_USD_PER_MILLION_INPUT_TOKENS = 0.1;
const MODEL_USD_PER_MILLION_OUTPUT_TOKENS = 0.5;

export function turnCostInr(audioSeconds: number, inputTokens: number, outputTokens: number) {
  const stt = (audioSeconds / 60) * STT_INR_PER_MINUTE;
  const modelUsd =
    (inputTokens * MODEL_USD_PER_MILLION_INPUT_TOKENS +
      outputTokens * MODEL_USD_PER_MILLION_OUTPUT_TOKENS) /
    1_000_000;
  const model = modelUsd * USD_TO_INR;
  return { stt, model, total: stt + model };
}
