"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type FC, type KeyboardEvent } from "react";
import { fieldClasses } from "@/components/desact/input";
import { cn } from "@/lib/cn";
import { twelveHourClock, useDateStyle, useDisplayLanguage } from "@/lib/date";
import { clockOf, parseTyped, shownTime, type Half } from "./parseTime";

type Props = {
  /** `HH:mm`, or "" for no time. What was typed and is not a time comes back as typed, so a check can refuse it. */
  value: string;
  onChange: (value: string) => void;
  id?: string;
  disabled?: boolean;
  /** Shown muted while the field is empty. */
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
};

const HALVES: Half[] = ["am", "pm"];

/**
 * The app's time field: a time is typed, never picked from a list. On the 12-hour clock (a US company on an English
 * page) it reads "9:00" with an AM | PM switch inside; elsewhere "9:00" too, on the 24-hour clock, and no switch. The
 * value stays `HH:mm`.
 */
export const TimePicker: FC<Props> = ({
  value,
  onChange,
  id,
  disabled = false,
  placeholder = "--:--",
  ariaLabel,
  className,
}) => {
  const t = useTranslations("common");
  const twelve = twelveHourClock({ language: useDisplayLanguage(), dateStyle: useDateStyle() });
  const clock = clockOf(value);
  // What the person is typing, until they leave the field; then the field writes the time its own way.
  const [draft, setDraft] = useState<string | null>(null);
  // The half a typed hour from 1 to 12 takes. Kept apart from the value: while a half-typed "6:" is not a time yet,
  // the afternoon the field was in must survive it.
  const [half, setHalf] = useState<Half>(clock && clock.hour >= 12 ? "pm" : "am");
  const shownHalf: Half = clock ? (clock.hour >= 12 ? "pm" : "am") : half;
  const switchRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const type = (typed: string) => {
    setDraft(typed);
    const parsed = parseTyped(typed, twelve, shownHalf);
    if (parsed) {
      setHalf(parsed.half);
      onChange(parsed.value);
    } else {
      // The value may have been set from outside since: the half on screen is the one to keep.
      setHalf(shownHalf);
      onChange(typed.trim());
    }
  };

  const pick = (next: Half) => {
    setHalf(next);
    setDraft(null);
    if (clock) onChange(`${String((clock.hour % 12) + (next === "pm" ? 12 : 0)).padStart(2, "0")}:${String(clock.minute).padStart(2, "0")}`);
  };

  const onSwitchKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const next: Half = shownHalf === "am" ? "pm" : "am";
    pick(next);
    switchRefs.current[HALVES.indexOf(next)]?.focus();
  };

  return (
    <div
      className={cn(
        fieldClasses,
        "flex h-9 items-center gap-1.5 pl-3 has-[input:focus-visible]:border-accent has-[input:focus-visible]:bg-card",
        "has-[input:focus-visible]:shadow-focus has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-subtle",
        twelve ? "pr-1" : "pr-3",
        className,
      )}
    >
      <input
        id={id}
        type="text"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-tertiary disabled:cursor-not-allowed"
        value={draft ?? shownTime(value, twelve)}
        onChange={(event) => type(event.target.value)}
        onBlur={() => setDraft(null)}
      />
      {twelve && (
        <div role="radiogroup" aria-label={t("timePicker.half")} className="flex h-7 shrink-0 gap-0.5 rounded-tag bg-mist p-0.5">
          {HALVES.map((option, index) => {
            const picked = option === shownHalf;
            return (
              <button
                key={option}
                ref={(node) => {
                  switchRefs.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={picked}
                tabIndex={picked ? 0 : -1}
                disabled={disabled}
                className={cn(
                  "h-6 rounded-glyph px-1.75 text-hint transition-colors",
                  picked ? "bg-card font-semibold text-primary shadow-card" : "font-medium text-tertiary hover:text-primary",
                )}
                onClick={() => pick(option)}
                onKeyDown={onSwitchKey}
              >
                {t(`timePicker.${option}`)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
