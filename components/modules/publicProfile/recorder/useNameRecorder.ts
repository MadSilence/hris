"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** A name is said in a breath; the server refuses anything longer. */
export const MAX_RECORDING_MS = 10_000;

/** How many bars the moving voice is drawn with. */
export const RECORDING_BARS = 30;

/** Browsers differ in what they record: WebM in Chrome and Firefox, MP4 in Safari. The server takes all three. */
const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];

export type RecorderState = "idle" | "asking" | "recording" | "blocked" | "failed";

export type FinishedRecording = { blob: Blob; durationMs: number; contentType: string };

const pickType = (): string | undefined => {
  const recorder = globalThis.MediaRecorder;
  if (!recorder || typeof recorder.isTypeSupported !== "function") return undefined;
  return TYPES.find((type) => recorder.isTypeSupported(type));
};

/**
 * Records how to say a name in the browser: asks for the microphone, shows the voice as bars and the seconds, and ends
 * on `stop` or by itself at ten seconds. A refused microphone is `blocked` — the rest of the page goes on.
 */
export function useNameRecorder(onFinished: (recording: FinishedRecording) => void, maxMs: number = MAX_RECORDING_MS) {
  const [state, setState] = useState<RecorderState>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  /** Which start the browser is being asked for: the answer to one that was cancelled is dropped. */
  const askRef = useRef(0);
  const timersRef = useRef<{ limit?: ReturnType<typeof setTimeout>; tick?: ReturnType<typeof setInterval>; frame?: number }>({});
  const audioRef = useRef<AudioContext | null>(null);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  const release = useCallback(() => {
    const timers = timersRef.current;
    if (timers.limit) clearTimeout(timers.limit);
    if (timers.tick) clearInterval(timers.tick);
    if (timers.frame !== undefined && typeof cancelAnimationFrame === "function") cancelAnimationFrame(timers.frame);
    timersRef.current = {};
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    void audioRef.current?.close().catch(() => undefined);
    audioRef.current = null;
  }, []);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  /** The voice's loudness as bars, newest on the right; nothing where the browser has no Web Audio. */
  const listen = useCallback((stream: MediaStream) => {
    const Context = globalThis.AudioContext;
    if (!Context || typeof requestAnimationFrame !== "function") return;
    try {
      const audio = new Context();
      const analyser = audio.createAnalyser();
      analyser.fftSize = 256;
      audio.createMediaStreamSource(stream).connect(analyser);
      audioRef.current = audio;
      const samples = new Uint8Array(analyser.fftSize);
      let last = 0;
      const frame = (now: number) => {
        if (now - last > 90) {
          last = now;
          analyser.getByteTimeDomainData(samples);
          let peak = 0;
          for (const s of samples) peak = Math.max(peak, Math.abs(s - 128));
          setLevels((prev) => [...prev, Math.min(1, peak / 64)].slice(-RECORDING_BARS));
        }
        timersRef.current.frame = requestAnimationFrame(frame);
      };
      timersRef.current.frame = requestAnimationFrame(frame);
    } catch {
      // The bars are decoration: a recording without them is still a recording.
    }
  }, []);

  const start = useCallback(async () => {
    if (recorderRef.current?.state === "recording") return;
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) {
      setState("failed");
      return;
    }
    setState("asking");
    const ask = ++askRef.current;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      if (ask !== askRef.current) return;
      const name = error instanceof DOMException || error instanceof Error ? error.name : "";
      setState(name === "NotAllowedError" || name === "SecurityError" ? "blocked" : "failed");
      return;
    }
    if (ask !== askRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    streamRef.current = stream;
    const type = pickType();
    const recorder = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
    recorderRef.current = recorder;
    chunksRef.current = [];
    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const durationMs = Math.min(maxMs, Math.max(1, Date.now() - startedAtRef.current));
      release();
      recorderRef.current = null;
      const contentType = (recorder.mimeType || type || "audio/webm").split(";")[0];
      const blob = new Blob(chunksRef.current, { type: contentType });
      chunksRef.current = [];
      setState("idle");
      if (blob.size > 0) onFinishedRef.current({ blob, durationMs, contentType });
    };
    startedAtRef.current = Date.now();
    setElapsedMs(0);
    setLevels([]);
    recorder.start(250);
    setState("recording");
    listen(stream);
    timersRef.current.tick = setInterval(() => setElapsedMs(Date.now() - startedAtRef.current), 200);
    timersRef.current.limit = setTimeout(stop, maxMs);
  }, [listen, maxMs, release, stop]);

  /** Leaves without keeping anything — the edit was cancelled or the field went away. */
  const cancel = useCallback(() => {
    askRef.current += 1;
    const recorder = recorderRef.current;
    if (recorder) {
      recorder.onstop = null;
      if (recorder.state !== "inactive") recorder.stop();
    }
    recorderRef.current = null;
    release();
    setState("idle");
  }, [release]);

  useEffect(() => cancel, [cancel]);

  return { state, elapsedMs, levels, start, stop, cancel, clearBlocked: () => setState("idle") };
}
