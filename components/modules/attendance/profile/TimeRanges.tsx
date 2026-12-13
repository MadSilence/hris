"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { AddIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { TimePicker } from "@/components/ui/TimePicker";
import { minutesOfDay, spanMinutes } from "@/components/modules/attendance/lib";
import { useTimeFormatter } from "@/lib/date";

export type TimeRange = { from: string; to: string };

/** What is wrong with a range, if anything, once the reader tried to submit. */
export const rangeError = (range: TimeRange): "from" | "to" | "order" | null => {
  if (minutesOfDay(range.from) === null) return "from";
  if (minutesOfDay(range.to) === null) return "to";
  return spanMinutes(range.from, range.to) === null ? "order" : null;
};

/** The minutes of every range, or null while one of them is not a span. */
export const rangesMinutes = (ranges: TimeRange[]): number | null => {
  let total = 0;
  for (const range of ranges) {
    const minutes = spanMinutes(range.from, range.to);
    if (minutes === null) return null;
    total += minutes;
  }
  return total;
};

type Props = {
  ranges: TimeRange[];
  onChange: (ranges: TimeRange[]) => void;
  /** The first row may not be removed in the log form; when adding time to a day every row can go. */
  firstRemovable?: boolean;
  tried: boolean;
  idPrefix: string;
  /** Editing one entry edits its one range: no rows are added. */
  allowAdd?: boolean;
  /** The server's refusal of the start time (an overlap), under the first From. */
  fromError?: string | null;
};

/**
 * From – To rows, "+ Add time" under them, × on every row but the first. No limit on the rows: a day split by breaks is
 * several pieces, and the gap between two is the break.
 */
export const TimeRanges: FC<Props> = ({ ranges, onChange, firstRemovable = false, tried, idPrefix, allowAdd = true, fromError }) => {
  const t = useTranslations("attendance");
  const formatTime = useTimeFormatter();
  const set = (index: number, patch: Partial<TimeRange>) =>
    onChange(ranges.map((range, i) => (i === index ? { ...range, ...patch } : range)));
  const add = () => {
    const last = ranges[ranges.length - 1];
    onChange([...ranges, { from: last?.to ?? "", to: "" }]);
  };

  return (
    <div className="flex flex-col gap-3">
      {ranges.map((range, index) => {
        const error = tried ? rangeError(range) : null;
        const removable = index > 0 || firstRemovable;
        return (
          <div key={index} className="flex items-start gap-3">
            <div className="grid flex-1 grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${idPrefix}-from-${index}`}>{t("person.from")}</Label>
                <TimePicker id={`${idPrefix}-from-${index}`} value={range.from} onChange={(from) => set(index, { from })} />
                <FieldError>{error === "from" ? t("log.fromRequired") : index === 0 ? fromError ?? null : null}</FieldError>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${idPrefix}-to-${index}`}>{t("person.to")}</Label>
                <TimePicker id={`${idPrefix}-to-${index}`} value={range.to} onChange={(to) => set(index, { to })} />
                <FieldError>
                  {error === "to" ? t("log.toRequired")
                    : error === "order" ? t("tab.form.timeAfter", { time: formatTime.ofDay(range.from) }) : null}
                </FieldError>
              </div>
            </div>
            {removable && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="mt-7.5"
                aria-label={t("tab.form.removeTime")}
                onClick={() => onChange(ranges.filter((_, i) => i !== index))}
              >
                <Icon icon={Cancel01Icon} size="sm" />
              </Button>
            )}
          </div>
        );
      })}
      {allowAdd && (
        <Button type="button" variant="ghost" size="sm" className="-ml-2 self-start text-accent-text" onClick={add}>
          <Icon icon={AddIcon} size="sm" />
          {t("tab.form.addTime")}
        </Button>
      )}
    </div>
  );
};
