import { INTENTS, type Classification } from "./types";

const CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";

const MODEL = "openai/gpt-6-luna";

const SYSTEM_PROMPT = `You listen to one caller sentence at a small Indian clinic. The caller speaks Hindi, English or a mix.
Return the caller's intent, your confidence from 0 to 1, and whether the sentence contains a danger sign.

Intents:
- doctor_status: asks if the doctor has arrived or when he will come
- booking: wants an appointment or follow-up visit
- report: asks about or wants to send a test report
- fees_timings_address: asks fees, clinic hours or location
- medical_question: asks a health question or what to do about a symptom, not an emergency
- danger_sign: the sentence is only about an emergency
- message_for_clinic: leaves a message for the clinic, for example "I am coming in five minutes"
- asks_if_ai: asks whether they are talking to a human, a machine or a computer
- other: clear, but none of the above
- unclear: garbled, empty or too short to understand

Danger sign: chest pain, trouble breathing, fainting or unconscious, heavy bleeding, fits, face drooping or slurred speech, a baby who will not wake or feed.
Set dangerSign to true if the sentence has any danger sign, even when the caller is mainly doing something else such as booking. Copy the exact danger words into dangerPhrase.
A child with fever, cough or a stomach ache is a medical_question, not a danger sign.
If the sentence is unclear, set a low confidence.`;

const RESPONSE_SCHEMA = {
  type: "json_schema",
  json_schema: {
    name: "classification",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      required: ["intent", "confidence", "dangerSign", "dangerPhrase"],
      properties: {
        intent: { type: "string", enum: INTENTS },
        confidence: { type: "number" },
        dangerSign: { type: "boolean" },
        dangerPhrase: { type: ["string", "null"] },
      },
    },
  },
};

export async function classify(transcript: string): Promise<{
  classification: Classification;
  inputTokens: number;
  outputTokens: number;
}> {
  const response = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      reasoning: { effort: "none" },
      response_format: RESPONSE_SCHEMA,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: transcript },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(`OpenRouter ${response.status}: ${await response.text()}`);
  }
  const data = await response.json();
  const parsed = JSON.parse(data.choices[0].message.content);
  return {
    classification: {
      intent: parsed.intent,
      confidence: parsed.confidence,
      dangerSign: parsed.dangerSign,
      dangerPhrase: parsed.dangerPhrase ?? undefined,
    },
    inputTokens: data.usage.prompt_tokens,
    outputTokens: data.usage.completion_tokens,
  };
}
