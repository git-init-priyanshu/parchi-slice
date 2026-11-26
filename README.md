# Parchi slice: one live caller turn

One caller sentence goes in. Parchi's decision comes out, with the time and cost of every step.

## Why this piece

The ₹1.13 per call cost, the 2-second silence rule and the "is the doctor in?" calls all depend on Parchi picking the right clip fast. A missed danger sign is the one failure that can hurt a patient.

## What is real

- Mic audio goes to Sarvam speech-to-text (`saaras:v3`, codemix mode).
- The transcript goes to `openai/gpt-6-luna` through OpenRouter, no reasoning (effort none), JSON schema output.
- The decision rules are plain code in `lib/decide.ts`. The model never picks the action.
- Time per step and cost per turn are measured, not made up.

## What is stubbed

- No telephony, no WhatsApp, no text-to-speech. Clips show as text.
- The doctor's status is a fixed line: "Doctor sahab 20 minute mein aa rahe hain."
- Scenario buttons send typed text, so they skip speech-to-text.

## Run it

1. Put `SARVAM_API_KEY` and `OPENROUTER_API_KEY` in `.env`.
2. `pnpm install`, then `pnpm dev`, then open http://localhost:3000.

## Tests

- `pnpm test`: unit tests for the decision rules and the cost maths. No network, no model.
- `pnpm eval`: runs every scenario in `lib/scenarios.json` through the running app and compares the decision with the expected one. Needs `pnpm dev` running.

## Where to read

- `lib/classify.ts`: the prompt.
- `lib/decide.ts`: the rules and the clips.
- `app/api/turn/route.ts`: the steps and their timers.
