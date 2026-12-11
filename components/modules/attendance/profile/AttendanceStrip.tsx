"use client";

import { useEffect, useRef, type FC } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { useShortDates } from "@/lib/date";
import { formatMinutes, type AttendanceLogDay } from "@/models/attendance";
import { weeksOf } from "@/components/modules/attendance/lib";
import { DayHeader, DayRow, weekHours } from "@/components/modules/attendance/grid";

type Props = {
  from: string;
  to: string;
  today: string;
  days: AttendanceLogDay[];
  loading: boolean;
  picked: ReadonlySet<string>;
  ringed: ReadonlySet<string>;
  onPrevious: () => void;
  onNext: () => void;
  /** A press on a day: a logged day opens, an empty one starts a pick. */
  onDayDown: (day: AttendanceLogDay) => void;
  /** Dragging over a day while a pick is open. */
  onDayEnter: (day: AttendanceLogDay) => void;
  onDragEnd: () => void;
};

/** The period as one row of days, the hours of each week under it; drag across it to pick days. */
export const AttendanceStrip: FC<Props> = ({
  from, to, today, days, loading, picked, ringed, onPrevious, onNext, onDayDown, onDayEnter, onDragEnd,
}) => {
  const t = useTranslations("attendance");
  const shortDates = useShortDates();
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const end = () => onDragEnd();
    window.addEventListener("pointerup", end);
    return () => window.removeEventListener("pointerup", end);
  }, [onDragEnd]);

  const weeks = weeksOf(days, today);
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-card border border-divider bg-card pb-5 pl-5 pr-4 pt-4">
      <div className="flex items-center gap-1">
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("tab.strip.previous")} onClick={onPrevious}>
          <Icon icon={ArrowLeft01Icon} size="sm" />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("tab.strip.next")} onClick={onNext}>
          <Icon icon={ArrowRight01Icon} size="sm" />
        </Button>
        <h3 className="ml-2 text-section-title text-primary">{shortDates.range(from, to)}</h3>
      </div>
      <div ref={scroller} className="overflow-x-auto select-none">
        <div className="flex w-fit flex-col gap-2">
          <DayHeader dates={days.map((d) => d.date)} today={today} />
          {loading && days.length === 0 ? (
            <div className="shimmer h-11 w-full rounded-control" />
          ) : (
            <DayRow
              weeks={weeks}
              picked={picked}
              ringed={ringed}
              bandLabel={(cell) => cell.name ?? (cell.holiday ? t("grid.holiday") : t("grid.timeOff"))}
              dayName={(day) => shortDates.date(day.date, { weekday: true })}
              tip={(day) => (
                <span>
                  <span className="font-medium text-primary">{shortDates.date(day.date, { weekday: true })}</span>
                  {" · "}
                  {day.loggedMinutes > 0
                    ? t("grid.tip.logged", { time: formatMinutes(day.loggedMinutes) })
                    : day.missing ? t("grid.tip.noHours") : t("grid.tip.nothing")}
                </span>
              )}
              onDayPointerDown={onDayDown}
              onDayPointerEnter={onDayEnter}
              weekLabel={weekHours}
              size="strip"
            />
          )}
        </div>
      </div>
    </div>
  );
};
