"use client";

import { FC, useId } from "react";
import { useTranslations } from "next-intl";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { FIRST_DAY_PARTS, LAST_DAY_PARTS, ONE_DAY_PARTS, type DayParts } from "@/components/modules/timeOff/lib/dayParts";

type Props = {
  /** One picked day, or a range — the choices differ (H2). */
  oneDay: boolean;
  parts: DayParts;
  onChange: (parts: DayParts) => void;
  disabled?: boolean;
};

/**
 * The request window's half-day toggle (TIME_OFF.md § "Half days" 9), built by us and sent to the designers
 * as built (H1 b): for one picked day "Full day · Morning · Afternoon"; for a range "First day: Full day · From
 * afternoon" and "Last day: Full day · Morning only" — a request is one continuous absence, so a range never starts
 * with a morning or ends with an afternoon (H2). The existing segmented control, never a new variant.
 */
export const DayPartToggle: FC<Props> = ({ oneDay, parts, onChange, disabled }) => {
  const t = useTranslations("leave");
  const firstId = useId();
  const lastId = useId();
  const word = (part: TimeOffDayPart, at: "one" | "first" | "last") => {
    if (part === TimeOffDayPart.FullDay) return t("dayPart.fullDay");
    if (at === "first") return t("dayPart.fromAfternoon");
    if (at === "last") return t("dayPart.morningOnly");
    return part === TimeOffDayPart.FirstHalf ? t("dayPart.morning") : t("dayPart.afternoon");
  };

  if (oneDay) {
    return (
      <SegmentedControl<TimeOffDayPart>
        aria-label={t("dayPart.label")}
        value={parts.startPart}
        disabled={disabled}
        onChange={(part) => onChange({ startPart: part, endPart: part })}
        options={ONE_DAY_PARTS.map((p) => ({ value: p, label: word(p, "one") }))}
      />
    );
  }

  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
      <span id={firstId} className="text-label font-medium text-secondary">{t("dayPart.firstDay")}</span>
      <SegmentedControl<TimeOffDayPart>
        aria-labelledby={firstId}
        value={parts.startPart}
        disabled={disabled}
        onChange={(part) => onChange({ ...parts, startPart: part })}
        options={FIRST_DAY_PARTS.map((p) => ({ value: p, label: word(p, "first") }))}
      />
      <span id={lastId} className="text-label font-medium text-secondary">{t("dayPart.lastDay")}</span>
      <SegmentedControl<TimeOffDayPart>
        aria-labelledby={lastId}
        value={parts.endPart}
        disabled={disabled}
        onChange={(part) => onChange({ ...parts, endPart: part })}
        options={LAST_DAY_PARTS.map((p) => ({ value: p, label: word(p, "last") }))}
      />
    </div>
  );
};
