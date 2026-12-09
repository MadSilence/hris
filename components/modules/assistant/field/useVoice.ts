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
 * Speaking into the field: the words appear as they are said; `keep` leaves them to edit, `drop` puts the field back
 * as it was. Never sends by itself. Where the browser cannot listen, `supported` is false and the microphone is left out.
 */
export const useVoice = (text: string, setText: (text: string) => void, lang: string) => {
  const [supported, setSupported] = React.useState(false);
  const [listening, setListening] = React.useState(false);
  const recognition = React.useRef<Recognition | null>(null);
  const before = React.useRef("");

  // Read after mount, so the server's render and the first client render agree.
  React.useEffect(() => setSupported(recognitionCtor() !== null), []);
  React.useEffect(() => () => recognition.current?.abort(), []);

  const start = () => {
    const Ctor = recognitionCtor();
    if (!Ctor || listening) return;
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    before.current = text;
    rec.onresult = (event) => {
      let heard = "";
      for (let i = 0; i < event.results.length; i += 1) heard += event.results[i][0].transcript;
      const lead = before.current.trim();
      setText(lead ? `${lead} ${heard.trim()}` : heard.trim());
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognition.current = rec;
    setListening(true);
    rec.start();
  };

  const keep = () => {
    recognition.current?.stop();
    recognition.current = null;
    setListening(false);
  };

  const drop = () => {
    recognition.current?.abort();
    recognition.current = null;
    setListening(false);
    setText(before.current);
  };

  return { supported, listening, start, keep, drop };
};
