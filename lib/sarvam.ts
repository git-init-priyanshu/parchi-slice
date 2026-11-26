const STT_URL = "https://api.sarvam.ai/speech-to-text";

export async function transcribe(audio: Blob): Promise<string> {
  const body = new FormData();
  body.append("file", new File([audio], "turn.webm", { type: "audio/webm" }));
  body.append("model", "saaras:v3");
  body.append("mode", "codemix");
  body.append("language_code", "hi-IN");

  const response = await fetch(STT_URL, {
    method: "POST",
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY! },
    body,
  });
  if (!response.ok) {
    throw new Error(`Sarvam STT ${response.status}: ${await response.text()}`);
  }
  const { transcript } = await response.json();
  return transcript;
}
