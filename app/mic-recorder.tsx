"use client";

import { useRef, useState } from "react";

type MicRecorderProps = {
  isDisabled: boolean;
  onRecorded: (audio: Blob, audioSeconds: number) => void;
};

export function MicRecorder({ isDisabled, onRecorded }: MicRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  async function startRecording() {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const startedAt = Date.now();
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const audio = new Blob(chunks, { type: recorder.mimeType });
        onRecorded(audio, (Date.now() - startedAt) / 1000);
      };
      recorder.start();
      recorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      setMicError("Could not open the microphone. Allow mic access in the browser and try again.");
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setIsRecording(false);
  }

  return (
    <div>
      <button
        type="button"
        className={isRecording ? "mic-button is-recording" : "mic-button"}
        disabled={isDisabled}
        onClick={isRecording ? stopRecording : startRecording}
      >
        {isRecording ? "Stop and send" : "Record caller sentence"}
      </button>
      <p className="hint">Speak one sentence in Hindi or English. Up to 30 seconds.</p>
      {micError && <p className="error">{micError}</p>}
    </div>
  );
}
