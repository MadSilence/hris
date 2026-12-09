"use client";

import { FC, useId } from "react";
import { useTranslations } from "next-intl";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { FIRST_DAY_PARTS, LAST_DAY_PARTS, ONE_DAY_PARTS, type DayParts } from "@/components/modules/timeOff/lib/dayParts";

type Props = {
  /** One picked day, or a range — the choices differ. */
  oneDay: boolean;
  parts: DayParts;
  onChange: (parts: DayParts) => void;
  disabled?: boolean;
};

/**
 * The half-day toggle: one day "Full day · First half · Second half"; a range "First day: Full day · Second half" and
 * "Last day: Full day · First half" — a request is one continuous absence, so a range never starts with a first half
 * or ends with a second half. Never "morning": people keep their own working hours.
 */
export const DayPartToggle: FC<Props> = ({ oneDay, parts, onChange, disabled }) => {
  const t = useTranslations("leave");
  const firstId = useId();
  const lastId = useId();
  const word = (part: TimeOffDayPart) =>
    part === TimeOffDayPart.FullDay
      ? t("dayPart.fullDay")
      : part === TimeOffDayPart.FirstHalf
        ? t("dayPart.firstHalf")
        : t("dayPart.secondHalf");

  // One label column for both forms, so the switches line up whichever is shown.
  const grid = "grid grid-cols-[minmax(96px,auto)_1fr] items-center gap-x-3.5 gap-y-3";
  if (oneDay) {
    return (
      <div className={grid}>
        <span id={firstId} className="text-label font-medium text-secondary">{t("dayPart.label")}</span>
        <SegmentedControl<TimeOffDayPart>
          aria-labelledby={firstId}
          value={parts.startPart}
          disabled={disabled}
          onChange={(part) => onChange({ startPart: part, endPart: part })}
          options={ONE_DAY_PARTS.map((p) => ({ value: p, label: word(p) }))}
        />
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
