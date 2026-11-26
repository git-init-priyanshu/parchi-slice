import { classify } from "@/lib/classify";
import { turnCostInr } from "@/lib/cost";
import { decide } from "@/lib/decide";
import { transcribe } from "@/lib/sarvam";
import type { TurnResult } from "@/lib/types";

export async function POST(request: Request) {
  const isTyped = request.headers.get("content-type")?.includes("application/json") ?? false;

  const requiredKeys = isTyped ? ["OPENROUTER_API_KEY"] : ["SARVAM_API_KEY", "OPENROUTER_API_KEY"];
  const missingKeys = requiredKeys.filter((name) => !process.env[name]);
  if (missingKeys.length > 0) {
    return Response.json(
      { error: `Missing ${missingKeys.join(" and ")} in .env.local. Add it and restart pnpm dev.` },
      { status: 500 },
    );
  }

  let typedTranscript = "";
  let audio: FormDataEntryValue | null = null;
  let audioSeconds = 0;
  if (isTyped) {
    typedTranscript = (await request.json()).transcript;
  } else {
    const form = await request.formData();
    audio = form.get("audio");
    audioSeconds = Number(form.get("audioSeconds"));
  }

  const hasValidInput = isTyped ? Boolean(typedTranscript) : audio instanceof Blob && audioSeconds > 0;
  if (!hasValidInput) {
    return Response.json({ error: "Send a transcript, or audio with its audioSeconds." }, { status: 400 });
  }

  try {
    const startedAt = performance.now();
    const transcript = audio instanceof Blob ? await transcribe(audio) : typedTranscript;
    const afterStt = performance.now();
    const { classification, inputTokens, outputTokens } = await classify(transcript);
    const afterModel = performance.now();
    const decision = decide(classification);
    const finishedAt = performance.now();

    const result: TurnResult = {
      input: isTyped ? "typed" : "speech",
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
