"use client";

import { useTranslations } from "next-intl";
import { useState, type FC } from "react";

import { dateToISO, isoToDate, localToday, useDateFormatter, useDateParser } from "@/lib/date";
import { Calendar, type CalendarRange } from "@/components/desact/calendar";
import { CalendarField } from "./CalendarField";

export type IsoRange = { start: string; end: string };

type Props = {
  /** Both ends `yyyy-MM-dd`, inclusive — or `null` for no range. */
  value: IsoRange | null;
  /** Called once both ends are picked, or with `null` when the range is cleared. */
  onChange: (value: IsoRange | null) => void;
  id?: string;
  disabled?: boolean;
  /** Shown while there is no range. */
  placeholder?: string;
  /** The longest range that may be picked, in days, both ends counted. */
  maxDays?: number;
  /** One day is an answer: the first click already gives it, a second one makes it a span. */
  singleDay?: boolean;
  /** The year an empty field opens on, at its January; this month unless given, or when it is this year. */
  openOnYear?: number;
  clearable?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
  className?: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** "11 Jan – 22 Jan 2027", "28 Dec 2026 – 8 Jan 2027": the year once when both ends share it, one date for one day. */
export const useRangeLabel = () => {
  const format = useDateFormatter();
  return (range: IsoRange) => {
    if (range.start === range.end) return format(range.start, { style: "medium" });
    const sameYear = range.start.slice(0, 4) === range.end.slice(0, 4);
    return `${format(range.start, { style: "medium", hideYear: sameYear })} – ${format(range.end, { style: "medium" })}`;
  };
};

/**
 * The date field in range mode. The first click starts a range and the band follows the pointer; the second ends it,
 * earlier or later. Typing works too ("11 Jan 2027 – 22 Jan 2027"). The range is committed only when both ends are
 * there; a half-picked one is dropped when the popover closes, so the caller never sees a range with one end.
 */
export const DateRangePicker: FC<Props> = ({
  value,
  onChange,
  id,
  disabled = false,
  placeholder,
  maxDays,
  singleDay = false,
  openOnYear,
  clearable = true,
  invalid = false,
  ariaLabel,
  className,
}) => {
  const t = useTranslations("common");
  const label = useRangeLabel();
  const format = useDateFormatter();
  const parse = useDateParser();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date | null>(null);
  const [typed, setTyped] = useState<string | null>(null);

  const typedRange = (() => {
    if (typed === null) return null;
    const [a, b] = typed.split(/\s+[–—-]\s*|\s*[–—]\s*/);
    const from = a ? parse(a) : null;
    const to = b ? parse(b) : null;
    if (!from) return null;
    return to ? (from <= to ? { from, to } : { from: to, to: from }) : { from };
  })();

  const committed: CalendarRange | undefined = value
    ? { from: isoToDate(value.start), to: isoToDate(value.end) }
    : undefined;
  const shown: CalendarRange | undefined = draft ? { from: draft } : typedRange ?? committed;

  const tooLong = (from: Date, to: Date) =>
    Boolean(maxDays && Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1 > maxDays);

  const commit = (next: IsoRange | null) => {
    setDraft(null);
    setTyped(null);
    onChange(next);
  };

  const settle = () => {
    if (typed === null) return;
    if (typed.trim() === "" && clearable) commit(null);
    else if (typedRange?.to && !tooLong(typedRange.from, typedRange.to))
      commit({ start: dateToISO(typedRange.from), end: dateToISO(typedRange.to) });
    else if (singleDay && typedRange) commit({ start: dateToISO(typedRange.from), end: dateToISO(typedRange.from) });
    else setTyped(null);
  };

  const pick = (day: Date) => {
    if (!draft) {
      setTyped(null);
      setDraft(day);
      if (singleDay) onChange({ start: dateToISO(day), end: dateToISO(day) });
      return;
    }
    const [start, end] = day < draft ? [day, draft] : [draft, day];
    commit({ start: dateToISO(start), end: dateToISO(end) });
    setOpen(false);
  };

  // With one end picked, the days too far from it cannot be the other end.
  const isDisabled = maxDays && draft
    ? (day: Date) => Math.abs(Math.round((day.getTime() - draft.getTime()) / DAY_MS)) > maxDays - 1
    : undefined;

  const fieldText = typed ?? (draft ? `${format(draft, { style: "medium" })}${singleDay ? "" : " – "}` : value ? label(value) : "");

  return (
    <CalendarField
      open={open}
      setOpen={setOpen}
      id={id}
      disabled={disabled}
      invalid={invalid}
      ariaLabel={ariaLabel}
      placeholder={placeholder ?? t("datePicker.pickRange")}
      className={className}
      text={fieldText}
      onType={(next) => {
        setDraft(null);
        setTyped(next);
      }}
      settle={settle}
      forget={() => {
        setTyped(null);
        setDraft(null);
      }}
      onClosed={() => {
        setDraft(null);
        settle();
      }}
      onClear={clearable && value ? () => commit(null) : undefined}
      clearLabel={t("datePicker.clearRange")}
    >
      <Calendar
        mode="range"
        selected={shown}
        defaultMonth={shown?.from ?? (openOnYear && openOnYear !== localToday().getFullYear() ? new Date(openOnYear, 0, 1) : undefined)}
        onSelect={pick}
        isDisabled={isDisabled}
        onToday={() => {
          // A range has no "today" to pick: Today shows this month, and starts the range on today.
          pick(localToday());
        }}
        onClear={clearable ? () => {
          commit(null);
          setOpen(false);
        } : undefined}
      />
    </CalendarField>
  );
};
