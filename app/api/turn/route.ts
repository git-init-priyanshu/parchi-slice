import { classify } from "@/lib/classify";
import { turnCostInr } from "@/lib/cost";
import { decide } from "@/lib/decide";
import { transcribe } from "@/lib/sarvam";
import type { TurnResult } from "@/lib/types";

export async function POST(request: Request) {
  const missingKeys = ["SARVAM_API_KEY", "OPENROUTER_API_KEY"].filter((name) => !process.env[name]);
  if (missingKeys.length > 0) {
    return Response.json(
      { error: `Missing ${missingKeys.join(" and ")} in .env.local. Add it and restart pnpm dev.` },
      { status: 500 },
    );
  }

  const form = await request.formData();
  const audio = form.get("audio");
  const audioSeconds = Number(form.get("audioSeconds"));
  if (!(audio instanceof Blob) || !(audioSeconds > 0)) {
    return Response.json({ error: "Send an audio file and its audioSeconds." }, { status: 400 });
  }

  try {
    const startedAt = performance.now();
    const transcript = await transcribe(audio);
    const afterStt = performance.now();
    const { classification, inputTokens, outputTokens } = await classify(transcript);
    const afterModel = performance.now();
    const decision = decide(classification);
    const finishedAt = performance.now();

    const result: TurnResult = {
      transcript,
      classification,
      decision,
      timingsMs: {
        stt: afterStt - startedAt,
        model: afterModel - afterStt,
        rules: finishedAt - afterModel,
        total: finishedAt - startedAt,
      },
      costInr: turnCostInr(audioSeconds, inputTokens, outputTokens),
    };
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 502 });
  }
}
