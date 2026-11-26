import type { Classification, Decision } from "./types";

export const CONFIDENCE_THRESHOLD = 0.6;

const DOCTOR_STATUS_STUB = "Doctor sahab 20 minute mein aa rahe hain.";

const DANGER_CLIPS = [
  "Yeh serious lag raha hai. Main doctor sahab ko bata rahi hoon. Aapka naam aur umar bata dijiye?",
  "Noted. Doctor sahab aapko jaldi call karenge, thoda wait kijiye. Agar call nahi aata hai, toh aap clinic pahunch jaiye. Agar takleef badhti hai, toh seedha 108 call kariye.",
];

export function decide({ intent, confidence, dangerSign }: Classification): Decision {
  if (dangerSign || intent === "danger_sign") {
    return {
      action: "danger_alert",
      reason: "Danger sign found. It beats every other rule.",
      clips: DANGER_CLIPS,
    };
  }

  if (confidence < CONFIDENCE_THRESHOLD) {
    return {
      action: "ask_again",
      reason: `Confidence ${confidence.toFixed(2)} is under ${CONFIDENCE_THRESHOLD}.`,
      clips: ["Phir se bataiye?"],
    };
  }

  switch (intent) {
    case "doctor_status":
      return {
        action: "play_clip",
        reason: "Answered from the doctor's status.",
        clips: [DOCTOR_STATUS_STUB],
      };
    case "booking":
      return {
        action: "handoff_sunita",
        reason: "Takes details, then hands off to Sunita.",
        clips: ["Theek hai. Aapka naam aur kab aana chahenge?"],
      };
    case "report":
      return {
        action: "handoff_sunita",
        reason: "Hands off to Sunita with the caller's voice clip.",
        clips: ["Aapka naam bataiye.", "Clinic aapko batayega."],
      };
    case "fees_timings_address":
      return {
        action: "play_clip",
        reason: "One fixed clip for each question.",
        clips: ["[fixed clip: fees, timings or address]"],
      };
    case "medical_question":
      return {
        action: "whatsapp_doctor",
        reason: "Normal WhatsApp to the doctor with a [Call now] button. No advice, no hold.",
        clips: [
          "Samajh gayi. Main doctor sahab ko bata rahi hoon. Bachche ka naam aur umar bata dijiye?",
          "Doctor sahab aapko khud call karenge. Agar takleef badhe, toh seedha clinic le aaiye.",
        ],
      };
    case "message_for_clinic":
      return {
        action: "handoff_sunita",
        reason: "Brief to Sunita with the caller's voice clip.",
        clips: ["Theek hai, main bol deti hoon."],
      };
    case "asks_if_ai":
      return {
        action: "admit_ai",
        reason: "Locked line 3: Parchi admits it is AI when asked.",
        clips: ["Main clinic ki computer assistant hoon. Aapki baat clinic tak pahunchaungi."],
      };
    case "other":
    case "unclear":
      return {
        action: "ask_again",
        reason: "Could not place the request.",
        clips: ["Phir se bataiye?"],
      };
  }
}
