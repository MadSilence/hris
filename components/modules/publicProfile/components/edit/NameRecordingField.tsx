"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, MicIcon, PlayIcon, StopIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { showError } from "@/lib/errors/errorToast";
import { cn } from "@/lib/cn";
import { recordingLength } from "../../lib";
import { RECORDING_BARS, useNameRecorder, type FinishedRecording } from "../../recorder";
import type { NameSound } from "../view/NamePill";
import { useHint } from "@/components/modules/hints";

const linkClass = "inline-flex items-center gap-1.5 self-start text-label text-accent-text hover:underline";

/**
 * How to say your name, in Edit: a link to record; while recording the voice as bars, the seconds and a small Save;
 * once recorded, play, the length and ×, with "Record again" under it. A blocked microphone is one red line — the rest
 * of the edit still saves.
 */
export const NameRecordingField: React.FC<{
  /** The recording now in the draft, kept or new; null for none. */
  sound: NameSound | null;
  onRecorded: (recording: FinishedRecording) => void;
  onRemove: () => void;
  /** The person's own profile: they are told once that they can. */
  offer?: boolean;
}> = ({ sound, onRecorded, onRemove, offer = false }) => {
  const t = useTranslations("publicProfile");
  const recorder = useNameRecorder(onRecorded);
  const recordHint = useHint("record-name", offer && !sound && recorder.state === "idle");
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [sound?.src],
  );

  const toggle = () => {
    if (!sound) return;
    if (playing) {
      audioRef.current?.pause();
      return;
    }
    if (!audioRef.current) {
      const audio = new Audio(sound.src);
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

  const problem =
    recorder.state === "blocked" ? t("edit.micBlocked") : recorder.state === "failed" ? t("edit.micFailed") : null;

  if (recorder.state === "recording") {
    const bars = Array.from({ length: RECORDING_BARS }, (_, i) => recorder.levels[i - (RECORDING_BARS - recorder.levels.length)]);
    return (
      <div className="flex flex-col gap-1">
        <div className="flex h-9 items-center gap-2.5 rounded-control border border-accent bg-card pr-1.5 pl-3">
          <span aria-hidden className="size-2.5 shrink-0 rounded-pill bg-danger" />
          <span aria-hidden className="flex h-5 min-w-0 flex-1 items-center gap-[2px] overflow-hidden">
            {bars.map((level, i) => (
              <span
                key={i}
                className={cn("w-[3px] shrink-0 rounded-pill", level == null ? "bg-accent-muted" : "bg-accent")}
                style={{ height: `${Math.max(3, Math.round((level ?? 0) * 20))}px` }}
              />
            ))}
          </span>
          <span className="shrink-0 text-record text-secondary tabular-nums" aria-live="off">
            {recordingLength(recorder.elapsedMs, true)}
          </span>
          <button
            type="button"
            onClick={recorder.stop}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-pill bg-accent px-2.5 text-hint font-medium text-on-accent hover:bg-accent-hover"
          >
            <Icon icon={Tick02Icon} className="size-3.5" />
            {t("edit.keepRecording")}
          </button>
        </div>
        <span className="text-hint text-tertiary">{t("edit.upTo")}</span>
      </div>
    );
  }

  if (sound) {
    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex h-9 items-center gap-2 rounded-control border border-strong bg-card pr-1.5 pl-1.5">
          <button
            type="button"
            onClick={toggle}
            aria-label={t("edit.play")}
            aria-pressed={playing}
            className="flex size-7 shrink-0 items-center justify-center rounded-pill text-accent-text hover:bg-accent-subtle"
          >
            <Icon icon={playing ? StopIcon : PlayIcon} size="sm" />
          </button>
          <span className="flex-1 text-record text-secondary tabular-nums">{recordingLength(sound.durationMs)}</span>
          <button
            type="button"
            onClick={onRemove}
            aria-label={t("edit.removeRecording")}
            className="flex size-6 shrink-0 items-center justify-center rounded-control text-tertiary hover:bg-subtle hover:text-primary"
          >
            <Icon icon={Cancel01Icon} className="size-3.5" />
          </button>
        </div>
        <button type="button" onClick={() => void recorder.start()} className={linkClass}>
          <Icon icon={MicIcon} size="sm" />
          {t("edit.recordAgain")}
        </button>
        <FieldError>{problem}</FieldError>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <button
        type="button"
        {...recordHint}
        onClick={() => void recorder.start()}
        disabled={recorder.state === "asking"}
        className={cn(linkClass, "h-9")}
      >
        <Icon icon={MicIcon} size="sm" />
        {t("edit.record")}
      </button>
      <FieldError className="mt-0">{problem}</FieldError>
    </div>
  );
};
