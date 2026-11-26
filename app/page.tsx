"use client";

import { useState } from "react";
import { MicRecorder } from "./mic-recorder";
import { ScenarioList } from "./scenario-list";
import { TurnTrace } from "./turn-trace";
import type { Scenario } from "./scenarios";
import type { TurnResult } from "@/lib/types";

type TurnState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; result: TurnResult };

export default function Page() {
  const [turn, setTurn] = useState<TurnState>({ status: "idle" });

  async function runTurn(request: RequestInit) {
    setTurn({ status: "loading" });
    try {
      const response = await fetch("/api/turn", { method: "POST", ...request });
      const body = await response.json();
      if (!response.ok) {
        setTurn({ status: "error", message: body.error });
        return;
      }
      setTurn({ status: "done", result: body });
    } catch {
      setTurn({ status: "error", message: "Could not reach the server. Is pnpm dev running?" });
    }
  }

  function runRecording(audio: Blob, audioSeconds: number) {
    const body = new FormData();
    body.append("audio", audio);
    body.append("audioSeconds", String(audioSeconds));
    runTurn({ body });
  }

  function runScenario({ transcript }: Scenario) {
    runTurn({
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ transcript }),
    });
  }

  return (
    <main className="page">
      <section className="panel">
        <h1>Parchi: one live caller turn</h1>
        <MicRecorder isDisabled={turn.status === "loading"} onRecorded={runRecording} />
        <hr className="divider" />
        <ScenarioList isDisabled={turn.status === "loading"} onSelect={runScenario} />
      </section>

      <section className="panel">
        <h2>What Parchi did</h2>
        {turn.status === "idle" && <p className="hint">Record a sentence to see each step.</p>}
        {turn.status === "loading" && <p>Listening and deciding...</p>}
        {turn.status === "error" && <p className="error">{turn.message}</p>}
        {turn.status === "done" && <TurnTrace result={turn.result} />}
      </section>
    </main>
  );
}
