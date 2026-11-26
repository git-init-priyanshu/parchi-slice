import { USD_TO_INR } from "@/lib/cost";
import type { Action, TurnResult } from "@/lib/types";

const SILENCE_BUDGET_MS = 2000;
const OPENING_CLIP = "Namaste, clinic mein aapka swagat hai. Bataiye?";

const ACTION_LABELS: Record<Action, string> = {
  play_clip: "Play a clip",
  handoff_sunita: "Hand off to Sunita",
  whatsapp_doctor: "WhatsApp the doctor",
  danger_alert: "Danger alert to doctor and Sunita (WhatsApp and phone call)",
  ask_again: "Ask again",
  admit_ai: "Admit it is an AI (locked line 3)",
};

type TurnTraceProps = {
  result: TurnResult;
};

export function TurnTrace({ result }: TurnTraceProps) {
  const { input, transcript, classification, decision, timingsMs, costInr } = result;
  const isOverBudget = timingsMs.total > SILENCE_BUDGET_MS;

  return (
    <div>
      {decision.action === "danger_alert" && (
        <div className="danger-alert">
          DANGER SIGN{classification.dangerPhrase ? `: "${classification.dangerPhrase}"` : ""}
        </div>
      )}

      <div className="step">
        <p className="step-label">0. Parchi opens the call</p>
        <p className="clip">{OPENING_CLIP}</p>
      </div>

      <div className="step">
        <p className="step-label">
          1. Transcript (
          {input === "typed" ? "typed scenario, speech-to-text skipped" : `${Math.round(timingsMs.stt)} ms`}
          )
        </p>
        <p className="step-value">{transcript || "(empty)"}</p>
      </div>

      <div className="step">
        <p className="step-label">2. Intent and confidence ({Math.round(timingsMs.model)} ms)</p>
        <p className="step-value">
          {classification.intent}, confidence {classification.confidence.toFixed(2)}
        </p>
      </div>

      <div className="step">
        <p className="step-label">3. Decision ({Math.round(timingsMs.rules)} ms)</p>
        <p className="step-value">
          <strong>{ACTION_LABELS[decision.action]}</strong>
        </p>
        <p className="hint">{decision.reason}</p>
      </div>

      <div className="step">
        <p className="step-label">4. Parchi would say</p>
        {decision.clips.map((clip) => (
          <p key={clip} className="clip">
            {clip}
          </p>
        ))}
      </div>

      <div className="step">
        <p className="step-label">5. Time against the 2 s silence budget</p>
        <p className={isOverBudget ? "over-budget" : "within-budget"}>
          {Math.round(timingsMs.total)} ms {isOverBudget ? "(over budget)" : "(within budget)"}
        </p>
      </div>

      <div className="step">
        <p className="step-label">6. Cost of this turn</p>
        <p className="step-value">
          ₹{costInr.total.toFixed(3)} (speech-to-text ₹{costInr.stt.toFixed(3)}, model ₹
          {costInr.model.toFixed(4)})
        </p>
        <p className="hint">Model cost converted at ₹{USD_TO_INR} per dollar.</p>
      </div>
    </div>
  );
}
