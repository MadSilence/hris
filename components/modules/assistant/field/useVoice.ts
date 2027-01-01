"use client";

import * as React from "react";

/** The part of the browser's speech recognition the field uses; not every browser has it. */
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type RecognitionCtor = new () => Recognition;

const recognitionCtor = (): RecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/**
 * The language the recogniser listens for. The browser recogniser cannot detect it, and people often keep the app in
 * English while speaking their own language — so the browser's first preferred language wins, and the app's language
 * is the fallback.
 */
export const recognitionLanguage = (appLanguage: string, preferred?: readonly string[]): string => {
  const languages = preferred ?? (typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language]);
  return languages.find((l) => Boolean(l)) ?? appLanguage;
};

/** How many bars the waveform has; the newest level enters on the right. */
export const VOICE_BAR_COUNT = 16;
/** A level every 80 ms is enough for the eye and keeps the field from rendering on every frame. */
const LEVEL_INTERVAL_MS = 80;
const SILENCE = Array.from({ length: VOICE_BAR_COUNT }, () => 0);

type Meter = { stream: MediaStream; context: AudioContext; frame: number };

/** Opens the microphone for its level only; the words come from the recogniser. Null where the browser says no. */
const openMeter = async (onLevel: (level: number) => void): Promise<Meter | null> => {
  const Context = typeof window === "undefined" ? undefined : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
  if (!Context || !navigator.mediaDevices?.getUserMedia) return null;
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    return null;
  }
  const context = new Context();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  const meter: Meter = { stream, context, frame: 0 };
  let last = 0;
  const tick = (now: number) => {
    if (now - last >= LEVEL_INTERVAL_MS) {
      last = now;
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const s of samples) sum += ((s - 128) / 128) ** 2;
      // Speech sits far below full scale; the gain makes a normal voice fill the bars.
      onLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4));
    }
    meter.frame = requestAnimationFrame(tick);
  };
  meter.frame = requestAnimationFrame(tick);
  return meter;
};

const closeMeter = (meter: Meter | null) => {
  if (!meter) return;
  cancelAnimationFrame(meter.frame);
  meter.stream.getTracks().forEach((track) => track.stop());
  void meter.context.close();
};

/**
 * Speaking into the field: the words appear as they are said; `keep` leaves them to edit, `drop` puts the field back
 * as it was. Never sends by itself. Where the browser cannot listen, `supported` is false and the microphone is left out.
 * `levels` is the microphone's recent loudness, 0–1, oldest first — the waveform.
 */
export const useVoice = (text: string, setText: (text: string) => void, appLanguage: string) => {
  const [supported, setSupported] = React.useState(false);
  const [listening, setListening] = React.useState(false);
  const [levels, setLevels] = React.useState<number[]>(SILENCE);
  const recognition = React.useRef<Recognition | null>(null);
  const meter = React.useRef<Meter | null>(null);
  // Bumped on every stop, so a microphone that opens after dictation ended is closed at once.
  const session = React.useRef(0);
  const before = React.useRef("");
  const current = React.useRef(text);
  current.current = text;

  const release = React.useCallback(() => {
    session.current += 1;
    closeMeter(meter.current);
    meter.current = null;
    setLevels(SILENCE);
  }, []);

  // Read after mount, so the server's render and the first client render agree.
  React.useEffect(() => setSupported(recognitionCtor() !== null), []);
  React.useEffect(
    () => () => {
      recognition.current?.abort();
      release();
    },
    [release],
  );

  const start = () => {
    const Ctor = recognitionCtor();
    if (!Ctor || listening) return;
    const rec = new Ctor();
    rec.lang = recognitionLanguage(appLanguage);
    rec.continuous = true;
    rec.interimResults = true;
    before.current = text;
    let left = text;
    rec.onresult = (event) => {
      // The last words may come after ✓: they finish what was dictated, never a field sent or edited since.
      if (recognition.current !== rec && current.current !== left) return;
      let heard = "";
      for (let i = 0; i < event.results.length; i += 1) heard += event.results[i][0].transcript;
      const lead = before.current.trim();
      left = lead ? `${lead} ${heard.trim()}` : heard.trim();
      setText(left);
    };
    const ended = () => {
      setListening(false);
      release();
    };
    rec.onend = ended;
    rec.onerror = ended;
    recognition.current = rec;
    setListening(true);
    rec.start();
    const mine = session.current;
    void openMeter((level) => setLevels((current) => [...current.slice(1), level])).then((opened) => {
      if (session.current === mine) meter.current = opened;
      else closeMeter(opened);
    });
  };

  const keep = () => {
    recognition.current?.stop();
    recognition.current = null;
    setListening(false);
    release();
  };

  const drop = () => {
    recognition.current?.abort();
    recognition.current = null;
    setListening(false);
    release();
    setText(before.current);
  };

  return { supported, listening, levels, start, keep, drop };
};
