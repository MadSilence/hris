"use client";

import * as React from "react";

import { useTranslations } from "next-intl";
import { useFieldDescription } from "@/components/desact/field-error";
import { cn } from "@/lib/cn";

export type SegmentedOption<T extends string> = {
  value: T;
  label: React.ReactNode;
  disabled?: boolean;
};

type Props<T extends string> = {
  options: SegmentedOption<T>[];
  /** Null while nothing is picked — every segment then looks unpicked, and Tab lands on the first. */
  value: T | null;
  onChange: (value: T) => void;
  /** A choice that may be left open: *Clear* stands after the buttons once something is picked. */
  onClear?: () => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  disabled?: boolean;
  /** Stretch to the parent's width, each segment an equal share (the default), or hug the labels. */
  fill?: boolean;
  /**
   * `sm`: Home's small switch. `window`: a switch inside an automations settings window. `pill`: a round one in a
   * settings window. `group`: the switch in the head of a grey group. The default is every other screen's.
   */
  size?: "md" | "sm" | "window" | "pill" | "group";
  /** The picked label in the accent colour: the switches of the holiday screens. */
  accent?: boolean;
  /** The small switch's track: `mist` (default), `divider` on a white page, `band` on the accent band. */
  tone?: "mist" | "divider" | "band";
  className?: string;
};

/**
 * Two to five options side by side. Two or three options are a segmented control, not a dropdown.
 *
 * <p>A radio group to a screen reader and to the keyboard: one tab stop (the picked segment), the arrow keys move the
 * pick and wrap, Home and End go to the ends, and a disabled segment is skipped.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  onClear,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  disabled = false,
  fill = true,
  size = "md",
  accent = false,
  tone = "mist",
  className,
}: Props<T>) {
  const t = useTranslations("common");
  const describedBy = useFieldDescription();
  const small = size === "sm";
  const inWindow = size === "window";
  const pill = size === "pill";
  const inGroup = size === "group";
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options.map((o, i) => (!disabled && !o.disabled ? i : -1)).filter((i) => i >= 0);
  const pickedIndex = options.findIndex((o) => o.value === value);
  const tabStop = pickedIndex >= 0 && enabled.includes(pickedIndex) ? pickedIndex : enabled[0] ?? -1;

  const pickAt = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    refs.current[index]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (enabled.length === 0) return;
    const at = enabled.indexOf(index);
    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = enabled[(at + 1) % enabled.length];
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = enabled[(at - 1 + enabled.length) % enabled.length];
        break;
      case "Home":
        next = enabled[0];
        break;
      case "End":
        next = enabled[enabled.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    pickAt(next);
  };

  const control = (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-disabled={disabled || undefined}
      aria-describedby={describedBy}
      className={cn(
        "inline-flex items-stretch gap-0.5 p-0.5",
        small ? "h-7 rounded-pill" : pill ? "h-9 rounded-pill p-[3px]" : inGroup ? "h-7 rounded-control" : "h-8 rounded-control",
        !small || tone === "mist" ? "bg-mist" : tone === "divider" ? "bg-divider" : "band-track",
        fill && "flex w-full",
        className,
      )}
    >
      {options.map((option, index) => {
        const picked = option.value === value;
        const off = disabled || option.disabled;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={picked}
            disabled={off}
            tabIndex={index === tabStop ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "inline-flex min-w-0 items-center justify-center truncate",
              small ? "rounded-pill px-2.5 text-hint leading-5" : pill ? "rounded-pill px-3.5 text-label" : inGroup ? "rounded-tag px-2.5 text-hint font-medium" : inWindow ? "rounded-tag px-3 text-label leading-5" : "rounded-control px-3 text-label",
              "transition-[background-color,color,box-shadow] duration-(--duration-hover)",
              "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
              fill && "flex-1",
              !small && (picked ? cn("bg-card", accent ? "text-accent-text" : "text-primary", inWindow || inGroup ? "shadow-segment" : "shadow-raised") : "text-secondary hover:text-primary"),
              small &&
                (picked
                  ? cn("bg-card font-medium text-primary", tone === "mist" && "shadow-card")
                  : cn("font-normal", tone === "band" ? "on-band hover:opacity-90" : "text-secondary hover:text-primary")),
              off && "cursor-not-allowed text-disabled hover:text-disabled",
            )}
          >
            {/* A flex box does not ellipsise its own text, so a label too long for its share is cut mid-letter. */}
            <span className="min-w-0 truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
  if (!onClear) return control;
  return (
    <div className={cn("flex items-center gap-3", !fill && "w-fit max-w-full")}>
      {control}
      {pickedIndex >= 0 && !disabled && (
        <button
          type="button"
          // Several fields can offer it at once, so to a screen reader it names its own.
          aria-label={ariaLabel ? t("actions.clearField", { field: ariaLabel }) : undefined}
          onClick={() => {
            onClear();
            // The button is about to go, and the focus with it.
            refs.current[enabled[0]]?.focus();
          }}
          className="shrink-0 rounded-tag text-hint font-medium text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {t("actions.clear")}
        </button>
      )}
    </div>
  );
}
