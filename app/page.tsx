"use client";

import { useState } from "react";
import { MicRecorder } from "./mic-recorder";
import { TurnTrace } from "./turn-trace";
import type { TurnResult } from "@/lib/types";

type TurnState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; result: TurnResult };

export default function Page() {
  const [turn, setTurn] = useState<TurnState>({ status: "idle" });

  async function runTurn(audio: Blob, audioSeconds: number) {
    setTurn({ status: "loading" });
    const form = new FormData();
    form.append("audio", audio);
    form.append("audioSeconds", String(audioSeconds));
    try {
      const response = await fetch("/api/turn", { method: "POST", body: form });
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

  return (
    <main className="page">
      <section className="panel">
        <h1>Parchi: one live caller turn</h1>
        <MicRecorder isDisabled={turn.status === "loading"} onRecorded={runTurn} />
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
