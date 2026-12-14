"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AlertCircle, Mic, Square, Trash2, Upload } from "lucide-react";

interface AudioSelfReviewProps {
  onAudioChange: (info: { hasAudio: boolean; durationSeconds: number }) => void;
}

const subscribeNoop = () => () => {};
function getAudioSupportSnapshot(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined"
  );
}

function getInsecureOriginSnapshot(): boolean {
  return typeof window !== "undefined" && !window.isSecureContext;
}

export function AudioSelfReview({ onAudioChange }: AudioSelfReviewProps) {
  const supported = useSyncExternalStore(
    subscribeNoop,
    getAudioSupportSnapshot,
    () => false
  );
  const insecureOrigin = useSyncExternalStore(
    subscribeNoop,
    getInsecureOriginSnapshot,
    () => false
  );
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioSourceLabel, setAudioSourceLabel] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Cleanup active streams/URLs on unmount or Next.js <Activity> hide
  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state === "recording"
      ) {
        mediaRecorderRef.current.stop();
      }
      stopTracks();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setError(null);
    if (!supported) {
      setError("Microphone recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setAudioSourceLabel("Recorded voice take (local browser playback)");
        stopTracks();
        setRecording(false);
        onAudioChange({ hasAudio: true, durationSeconds: elapsed });
      };

      setElapsed(0);
      recorder.start();
      setRecording(true);
      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } catch {
      stopTracks();
      setRecording(false);
      setError(
        "Microphone access was blocked or unavailable. You can still upload an audio file or submit your written response."
      );
    }
  };

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.stop();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      setError("Please select a valid audio file (MP3, WAV, M4A, or WebM).");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError("Audio file is larger than 25 MB. Please choose a shorter clip.");
      return;
    }
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setAudioSourceLabel(`Uploaded clip: ${file.name}`);
    onAudioChange({ hasAudio: true, durationSeconds: 0 });
  };

  const clearAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioSourceLabel("");
    setElapsed(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onAudioChange({ hasAudio: false, durationSeconds: 0 });
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
            Optional Spoken Audio Self-Review
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            Practice pacing out loud. Audio stays strictly in this browser tab
            and is never uploaded or transcribed automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {supported ? (
            recording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-danger)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-800"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">Stop ({formatTimer(elapsed)})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                <Mic className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Record Voice Take</span>
              </button>
            )
          ) : insecureOrigin ? (
            <span className="text-[11px] font-medium text-[var(--accent-amber)]">
              Open via localhost or HTTPS to enable mic recording
            </span>
          ) : null}

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Audio</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-[var(--accent-danger-soft)] px-3 py-2 text-xs text-[var(--accent-danger)]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {audioUrl ? (
        <div className="mt-3 flex flex-col gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="truncate text-xs font-medium text-[var(--ink-secondary)]">
              {audioSourceLabel}
            </p>
            <audio controls src={audioUrl} className="h-9 w-full" />
          </div>
          <button
            type="button"
            onClick={clearAudio}
            aria-label="Discard local audio clip"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--accent-danger-soft)] hover:text-[var(--accent-danger)]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
