"use client";

import * as React from "react";
import { showError } from "@/lib/errors/errorToast";

/** Plays a recorded name from its start; another recording, or leaving the page, stops it. */
export const useNameSound = (src: string | null | undefined) => {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [src],
  );

  const play = () => {
    if (!src) return;
    if (!audioRef.current) {
      const audio = new Audio(src);
      audio.onended = () => setPlaying(false);
      audio.onpause = () => setPlaying(false);
      audioRef.current = audio;
    }
    audioRef.current.currentTime = 0;
    setPlaying(true);
    audioRef.current.play().catch((error: unknown) => {
      setPlaying(false);
      showError(error);
    });
  };

  return { playing, play, stop: () => audioRef.current?.pause() };
};
