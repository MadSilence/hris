"use client";

import { FC, useId } from "react";
import { useTranslations } from "next-intl";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useTimeFormatter } from "@/lib/date";
import {
  DEFAULT_HOURS,
  FIRST_DAY_PARTS,
  halfOf,
  LAST_DAY_PARTS,
  ONE_DAY_PARTS,
  WHOLE_DAYS,
  type DayParts,
  type PartsOffer,
} from "@/components/modules/timeOff/lib/dayParts";
import { clockOfHour } from "@/components/modules/timeOff/lib/leaveSpanText";

type Props = {
  /** One picked day, or a range — the choices differ. */
  oneDay: boolean;
  /** What the policy takes: halves, or whole hours of one day. */
  offer: PartsOffer;
  parts: DayParts;
  onChange: (parts: DayParts) => void;
  disabled?: boolean;
};

/**
 * The part-of-a-day toggle: one day "Full day · First half · Second half", or "Full day · Part of the day" with its
 * hours on a policy counted in hours; a range "First day: Full day · Second half" and
 * "Last day: Full day · First half" — a request is one continuous absence, so a range never starts with a first half
 * or ends with a second half. Never "morning": people keep their own working hours.
 */
export const DayPartToggle: FC<Props> = ({ oneDay, offer, parts, onChange, disabled }) => {
  const t = useTranslations("leave");
  const firstId = useId();
  const lastId = useId();
  const word = (part: TimeOffDayPart) =>
    part === TimeOffDayPart.FullDay
      ? t("dayPart.fullDay")
      : part === TimeOffDayPart.Hours
      ? t("dayPart.hours")
      : part === TimeOffDayPart.FirstHalf
        ? t("dayPart.firstHalf")
        : t("dayPart.secondHalf");

  // One label column for both forms, so the switches line up whichever is shown.
  const grid = "grid grid-cols-[minmax(96px,auto)_minmax(0,1fr)] items-center gap-x-3.5 gap-y-3";
  if (oneDay) {
    const byHours = offer === "hours";
    const half = halfOf(parts.startPart);
    // A half filed while the policy took halves stays on offer beside the hours.
    const options = byHours ? [TimeOffDayPart.FullDay, ...(half ? [half] : []), TimeOffDayPart.Hours] : ONE_DAY_PARTS;
    return (
      <div className={grid}>
        <span id={firstId} className="text-label font-medium text-secondary">{t("dayPart.label")}</span>
        <SegmentedControl<TimeOffDayPart>
          aria-labelledby={firstId}
          value={parts.startPart}
          disabled={disabled}
          onChange={(part) =>
            onChange(part === TimeOffDayPart.Hours
              ? { startPart: part, endPart: part, ...DEFAULT_HOURS }
              : part === TimeOffDayPart.FullDay ? WHOLE_DAYS : { startPart: part, endPart: part })}
          options={options.map((p) => ({ value: p, label: word(p) }))}
          // Three names do not fit equal shares of the column: each takes the room of its own words.
          className="[&_button]:flex-auto [&_button]:px-2"
        />
        {parts.startPart === TimeOffDayPart.Hours ? <HourRange parts={parts} onChange={onChange} disabled={disabled} /> : null}
      </div>
    );
  }

  return (
    <div className={grid}>
      <span id={firstId} className="text-label font-medium text-secondary">{t("dayPart.firstDay")}</span>
      <SegmentedControl<TimeOffDayPart>
        aria-labelledby={firstId}
        value={parts.startPart}
        disabled={disabled}
        onChange={(part) => onChange({ ...parts, startPart: part })}
        options={FIRST_DAY_PARTS.map((p) => ({ value: p, label: word(p) }))}
      />
      <span id={lastId} className="text-label font-medium text-secondary">{t("dayPart.lastDay")}</span>
      <SegmentedControl<TimeOffDayPart>
        aria-labelledby={lastId}
        value={parts.endPart}
        disabled={disabled}
        onChange={(part) => onChange({ ...parts, endPart: part })}
        options={LAST_DAY_PARTS.map((p) => ({ value: p, label: word(p) }))}
      />
    </div>
  );
};

const HOURS = Array.from({ length: 25 }, (_, hour) => hour);

/** Whole hours of the one day, the end always after the start: a start moved past it takes the end along. */
const HourRange: FC<Pick<Props, "parts" | "onChange" | "disabled">> = ({ parts, onChange, disabled }) => {
  const t = useTranslations("leave");
  const times = useTimeFormatter();
  const id = useId();
  const from = parts.fromHour ?? DEFAULT_HOURS.fromHour;
  const to = parts.toHour ?? DEFAULT_HOURS.toHour;
  const field = (name: "from" | "to", value: number, hours: number[], pick: (hour: number) => void) => (
    <>
      <label htmlFor={`${id}${name}`} className="text-label font-medium text-secondary">
        {name === "from" ? t("dayPart.from") : t("dayPart.to")}
      </label>
      <SearchableSelect
        id={`${id}${name}`}
        options={hours.map((hour) => ({ value: String(hour), label: times.ofDay(clockOfHour(hour)) }))}
        value={String(value)}
        onChange={(v) => v && pick(Number(v))}
        findLabel={t("dayPart.findTime")}
        clearable={false}
        disabled={disabled}
        className="w-36"
      />
    </>
  );
  return (
    <>
      {field("from", from, HOURS.slice(0, 24), (hour) =>
        onChange({ ...parts, fromHour: hour, toHour: Math.max(to, hour + 1) }))}
      {field("to", to, HOURS.slice(from + 1), (hour) => onChange({ ...parts, fromHour: from, toHour: hour }))}
    </>
  );
};
