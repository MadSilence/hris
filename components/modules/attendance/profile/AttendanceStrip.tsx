"use client";

import { useEffect, type FC } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Copy01Icon,
  InformationCircleIcon,
  PlusSignIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { formatMinutes, type AttendanceLogDay } from "@/models/attendance";
import { weeksOf } from "@/components/modules/attendance/lib";
import { DayHeader, DayRow, useDayColumns, weekHours } from "@/components/modules/attendance/grid";

type Props = {
  from: string;
  to: string;
  today: string;
  days: AttendanceLogDay[];
  loading: boolean;
  picked: ReadonlySet<string>;
  ringed: ReadonlySet<string>;
  /** The day whose hours are being copied. */
  copying: string | null;
  /** The reader may log: a day with no hours offers a +. */
  canLog: boolean;
  /** Days are being picked: a quiet line under the row says how. */
  picking: boolean;
  onPrevious: () => void;
  onNext: () => void;
  /** A press on a day: picks or drops it while picking; otherwise an empty day starts a pick, a logged one waits for the release. */
  onDayDown: (day: AttendanceLogDay, shiftKey: boolean) => void;
  /** Dragging over a day: extends a pick, or starts one from a pressed logged day. */
  onDayEnter: (day: AttendanceLogDay) => void;
  /** The pointer is released anywhere: ends a drag, or opens a logged day pressed without moving. */
  onDragEnd: () => void;
  /** The browser cancels the gesture: nothing opens. */
  onDragCancel: () => void;
};

const LEGEND = [
  { key: "logged", look: "att-logged" },
  { key: "overtime", look: "att-over" },
  { key: "noHours", look: "att-missing", icon: PlusSignIcon, tone: "text-status-pending-text" },
  { key: "timeOff", look: "w-5 rounded-pill border border-field bg-card" },
  { key: "weekendOrHoliday", look: "bg-subtle" },
  { key: "today", look: "att-today" },
  { key: "stillToCome", look: "att-future" },
  { key: "picked", look: "bg-accent", icon: Tick02Icon, tone: "text-on-accent" },
  { key: "copyingFrom", look: "att-logged", icon: Copy01Icon, tone: "text-accent-text" },
] as const;

/** What the squares mean, out of the strip's way behind the (i). */
const LegendMenu: FC = () => {
  const t = useTranslations("attendance");
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" className="ml-auto text-tertiary" aria-label={t("legend.open")}>
          <Icon icon={InformationCircleIcon} size="sm" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto min-w-48 p-1">
        <ul className="flex flex-col">
          {LEGEND.map((item) => (
            <li key={item.key} className="flex h-8 items-center gap-2.5 px-2 text-body text-primary">
              <span className="flex w-5 justify-center" aria-hidden>
                <span className={cn("flex size-3.5 items-center justify-center rounded-glyph", item.look)}>
                  {"icon" in item && <Icon icon={item.icon} size="sm" strokeWidth={2} className={cn("size-2.5", item.tone)} />}
                </span>
              </span>
              {t(`legend.${item.key}`)}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
};

/** The period as one row of days, the hours of each week under it; drag across it to pick days. */
export const AttendanceStrip: FC<Props> = ({
  from, to, today, days, loading, picked, ringed, copying, canLog, picking, onPrevious, onNext, onDayDown, onDayEnter,
  onDragEnd, onDragCancel,
}) => {
  const t = useTranslations("attendance");
  const shortDates = useShortDates();
  const { box, column, fade } = useDayColumns<HTMLDivElement>(days.length, 0);

  useEffect(() => {
    const end = () => onDragEnd();
    const cancel = () => onDragCancel();
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [onDragEnd, onDragCancel]);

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
        <LegendMenu />
      </div>
      <div
        ref={box}
        data-fade={fade}
        // The lifted square rises above the box's top edge; the padding keeps it from being clipped.
        className={cn(
          "-mt-1 overflow-x-auto pt-1 select-none",
          "data-[fade=start]:[mask-image:linear-gradient(to_right,transparent,black_24px)]",
          "data-[fade=end]:[mask-image:linear-gradient(to_left,transparent,black_24px)]",
          "data-[fade=both]:[mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-24px),transparent)]",
        )}
      >
        <div className="flex w-fit flex-col gap-2">
          <DayHeader dates={days.map((d) => d.date)} today={today} column={column} />
          {loading && days.length === 0 ? (
            <div className="shimmer h-11 w-full rounded-control" />
          ) : (
            <DayRow
              weeks={weeks}
              column={column}
              picked={picked}
              ringed={ringed}
              copying={copying}
              plus={canLog}
              bandLabel={(cell) => cell.name ?? t("grid.timeOff")}
              bandTip={(cell) => t("grid.tip.dated", {
                days: shortDates.range(cell.days[0].date, cell.days[cell.days.length - 1].date, { weekday: true }),
                what: cell.name ?? t("grid.timeOff"),
              })}
              holidayTip={(run) => t("grid.tip.dated", {
                days: shortDates.range(run.from, run.to, { weekday: true }),
                what: run.names.join(", "),
              })}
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
              onDayPointerDown={(day, event) => onDayDown(day, event.shiftKey)}
              onDayPointerEnter={onDayEnter}
              onDayKeyPress={(day, event) => {
                onDayDown(day, event.shiftKey);
                onDragEnd();
              }}
              weekLabel={weekHours}
              size="strip"
            />
          )}
        </div>
      </div>
      {picking && <p className="-mt-1.5 text-hint text-tertiary">{t("tab.strip.pickHint")}</p>}
    </div>
  );
};
