export const INTENTS = [
  "doctor_status",
  "booking",
  "report",
  "fees_timings_address",
  "medical_question",
  "danger_sign",
  "message_for_clinic",
  "asks_if_ai",
  "other",
  "unclear",
] as const;

export type Intent = (typeof INTENTS)[number];

export type Classification = {
  intent: Intent;
  confidence: number;
  dangerSign: boolean;
  dangerPhrase?: string;
};

export type Action =
  | "play_clip"
  | "handoff_sunita"
  | "whatsapp_doctor"
  | "danger_alert"
  | "ask_again"
  | "admit_ai";

export type Decision = {
  action: Action;
  reason: string;
  clips: string[];
};

export type TurnResult = {
  input: "speech" | "typed";
  transcript: string;
  classification: Classification;
  decision: Decision;
  timingsMs: { stt: number; model: number; rules: number; total: number };
  costInr: { stt: number; model: number; total: number };
};
