"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Volume02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { showError } from "@/lib/errors/errorToast";
import { cn } from "@/lib/cn";
import { recordingLength } from "../../lib";

/** What the sound pill plays: the saved recording's address, or a fresh one still only in the browser. */
export type NameSound = { src: string; durationMs: number };

/** The small pill beside the name that says it aloud. */
export const NamePill: React.FC<{ sound: NameSound; name: string; light?: boolean }> = ({ sound, name, light }) => {
  const t = useTranslations("publicProfile");
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [sound.src],
  );

  const play = () => {
    if (!audioRef.current) {
      const audio = new Audio(sound.src);
      audio.onended = () => setPlaying(false);
      audio.onpause = () => setPlaying(false);
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    audio.currentTime = 0;
    setPlaying(true);
    audio.play().catch((error: unknown) => {
      setPlaying(false);
      showError(error);
    });
  };

  return (
    <button
      type="button"
      onClick={play}
      aria-label={t("page.playName", { name })}
      aria-pressed={playing}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-pill border pr-2.5 pl-2 text-hint font-medium",
        light ? "border-strong text-secondary hover:bg-subtle" : "border-on-accent/40 text-on-accent hover:bg-on-accent/15",
      )}
    >
      <Icon icon={Volume02Icon} className="size-3.5" />
      {recordingLength(sound.durationMs)}
    </button>
  );
};
