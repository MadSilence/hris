"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { isoToDate, partsToISO, useWeekStartsOn, isoToday } from "@/lib/date";
import { MONTH_KEYS, WEEKDAY_KEYS } from "@/components/modules/calendar/lib/dateRange";
import { dayMovedByKey } from "@/components/modules/calendar/lib/dayKeys";
import { useDayLabel } from "@/components/modules/calendar/hooks/useDayLabel";
import { useRovingDay } from "@/components/modules/calendar/hooks/useRovingDay";
import { inRange, monthsLayout, monthsOf, monthWeeks, type DayRange } from "@/components/modules/timeOff/lib/leaveDays";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { drawnHalf } from "@/components/modules/timeOff/lib/dayParts";
import { toTagColor } from "@/lib/theme/tags";
import { LEAVE_CLASSES } from "@/lib/theme/leave";

/** Time off already on the month: where it is, and — to mark it in its own colour — what it is. */
export type BookedSpan = Pick<DayRange, "start" | "end"> & {
  startPart?: string | null;
  endPart?: string | null;
  color?: string | null;
  pending?: boolean;
  /** The hover's two lines: whose leave and which, then its dates and status. */
  tip?: { title: string; detail: string };
};

/**
 * Whether `iso` is wholly off in `span`: a day whose other half or other hours are still free can still be asked for.
 */
export const bookedWhole = (iso: string, span: BookedSpan): boolean => {
  if (!inRange(iso, span)) return false;
  if (span.startPart === TimeOffDayPart.Hours || span.endPart === TimeOffDayPart.Hours) return false;
  if (iso === span.start && (span.startPart === TimeOffDayPart.SecondHalf || (span.start === span.end && span.startPart === TimeOffDayPart.FirstHalf))) {
    return false;
  }
  return !(iso === span.end && span.endPart === TimeOffDayPart.FirstHalf);
};

/**
 * The half an end circle of `range` stands for, if any: a one-day range its own half; a range's first day its
 * second half, its last day its first half. Time runs left to right, so the first half is the left one.
 */
export const endHalf = (iso: string, range: DayRange | null): "left" | "right" | null => {
  if (!range) return null;
  const startHalf = drawnHalf(range.startPart, range);
  const lastHalf = drawnHalf(range.endPart, range);
  if (iso === range.start && iso === range.end) {
    const part = startHalf ?? lastHalf;
    return part === TimeOffDayPart.FirstHalf ? "left" : part === TimeOffDayPart.SecondHalf ? "right" : null;
  }
  if (iso === range.start && startHalf === TimeOffDayPart.SecondHalf) return "right";
  if (iso === range.end && lastHalf === TimeOffDayPart.FirstHalf) return "left";
  return null;
};

/**
 * The month a request's days are picked on and shown on, drawn as every day-picking month in the product is: the range
 * is one capsule that holds its filled end circles, cut square at a week's edge; days off inside it take the capsule
 * too; a range from the month before comes in from the left edge. A half-day end is a ring with only its half filled.
 * Today is a tint without a ring — the ring means picked. Read-only when `onDayClick` is absent; with it, one day is in
 * the tab order and the arrows move it, turning the month at its edge.
 */
type MonthProps = {
  year: number;
  month: number;
  range: DayRange | null;
  /** The range is still being chosen: the end is the day under the pointer — a subtle circle in an accent ring. */
  preview?: boolean;
  /** `md` the request window; `sm` two months side by side. */
  size?: "md" | "sm";
  /** The neighbours' days: dimmed (one month) or left blank (two months). */
  otherMonthDays?: "dim" | "blank";
  /** A day's name, when given, shows on hover. */
  holidays?: ReadonlySet<string> | ReadonlyMap<string, string>;
  isNonWorking: (d: Date) => boolean;
  /** Time off already there, tinted under the range being picked. */
  booked?: readonly BookedSpan[];
  /**
   * The request window's booked days: each in its leave's colour, named on hover, and not picked — a range may still
   * run across them.
   */
  lockBooked?: boolean;
  /** Days a busy time holds, with the hover's words: struck out and not picked, or only marked with a dot. */
  held?: ReadonlyMap<string, { stops: boolean; tip: string }>;
  /** Public holidays as a pale accent circle rather than a day off. */
  markHolidays?: boolean;
  /** Without the card's border and padding — the month stands in a half of a window. */
  frameless?: boolean;
  /** Arrows either side of the month's name — the request window. */
  onStep?: (by: -1 | 1) => void;
  onDayClick?: (iso: string) => void;
  onDayHover?: (iso: string | null) => void;
  /** Six week rows whatever the month: a month of five weeks leaves its last row blank, so nothing moves. */
  sixRows?: boolean;
  className?: string;
};

const useMonthTitle = () => {
  const t = useTranslations("calendar");
  return (year: number, month: number) =>
    t("period.month", { month: t(`months.long.${MONTH_KEYS[month]}`), year: String(year) });
};

const useWeekdayLetters = () => {
  const t = useTranslations("calendar");
  const weekStartsOn = useWeekStartsOn();
  return Array.from({ length: 7 }, (_, i) => {
    const key = WEEKDAY_KEYS[(weekStartsOn + i) % 7];
    return { key, label: t(`weekdays.narrow.${key}`) };
  });
};

/** A booked day's two lines, or a holiday's name, on hover, in the product's light tooltip. */
const withTip = (tip: BookedSpan["tip"], name: string | undefined, day: React.ReactElement) =>
  tip || name ? (
    <Tooltip>
      <TooltipTrigger asChild>{day}</TooltipTrigger>
      <TooltipContent>
        {tip ? (
          <>
            <span className="block font-medium">{tip.title}</span>
            <span className="block text-tertiary">{tip.detail}</span>
            {name ? <span className="block text-tertiary">{name}</span> : null}
          </>
        ) : (
          name
        )}
      </TooltipContent>
    </Tooltip>
  ) : (
    day
  );

export const LeaveMonthGrid: React.FC<MonthProps> = ({
  year,
  month,
  range,
  preview = false,
  size = "md",
  otherMonthDays = "dim",
  holidays,
  isNonWorking,
  booked,
  lockBooked = false,
  held,
  markHolidays = false,
  frameless = false,
  onStep,
  onDayClick,
  onDayHover,
  sixRows = false,
  className,
}) => {
  const t = useTranslations("leave");
  const title = useMonthTitle();
  const letters = useWeekdayLetters();
  const weekStartsOn = useWeekStartsOn();
  const weeks = React.useMemo(() => monthWeeks(year, month, weekStartsOn), [year, month, weekStartsOn]);
  const todayISO = isoToday();
  const pickable = Boolean(onDayClick);
  const labelOfDay = useDayLabel();
  const { gridRef, tabStop, setFocusedDay, moveFocusTo } = useRovingDay(partsToISO(year, month, 1).slice(0, 7), [
    range?.start,
    todayISO,
  ]);
  const onDayKeyDown = (e: React.KeyboardEvent, iso: string) => {
    const target = dayMovedByKey(e.key, iso, weekStartsOn);
    if (!target) return;
    e.preventDefault();
    const to = isoToDate(target);
    const months = (to.getFullYear() - year) * 12 + to.getMonth() - month;
    if (months !== 0 && !onStep) return;
    for (let i = 0; i < Math.abs(months); i++) onStep?.(months < 0 ? -1 : 1);
    moveFocusTo(target);
  };
  const cell = size === "md" ? "h-[42px]" : "h-8";
  const circle = size === "md" ? "size-[34px]" : "size-7";
  // The capsule's round ends sit 4 px outside the end circles: half the circle plus four from the cell's centre.
  const capsuleStart = size === "md" ? "left-[calc(50%-21px)]" : "left-[calc(50%-18px)]";
  const capsuleEnd = size === "md" ? "right-[calc(50%-21px)]" : "right-[calc(50%-18px)]";

  return (
    <div className={cn(!frameless && "rounded-card border border-divider px-4 pt-3 pb-3.5", className)}>
      {onStep ? (
        <div className="mb-2 flex items-center justify-between">
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t("month.previous")} onClick={() => onStep(-1)}>
            <Icon icon={ArrowLeft01Icon} size="sm" />
          </Button>
          <p className="text-body font-semibold text-primary">{title(year, month)}</p>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t("month.next")} onClick={() => onStep(1)}>
            <Icon icon={ArrowRight01Icon} size="sm" />
          </Button>
        </div>
      ) : (
        <p className="mb-2 text-body font-semibold text-primary">{title(year, month)}</p>
      )}

      <div className="grid grid-cols-7 pb-1">
        {letters.map((l, i) => (
          <span key={`${l.key}-${i}`} className="text-center text-hint font-medium text-tertiary">
            {l.label}
          </span>
        ))}
      </div>

      <div
        ref={gridRef}
        className="flex flex-col gap-1"
        onMouseLeave={onDayHover ? () => onDayHover(null) : undefined}
        onBlur={onDayHover ? (e) => { if (!e.currentTarget.contains(e.relatedTarget)) onDayHover(null); } : undefined}
        {...(pickable ? { role: "grid", "aria-label": title(year, month) } : {})}
      >
        {weeks.map((week) => (
          <div key={week[0].iso} role={pickable ? "row" : undefined} className="grid grid-cols-7">
            {week.map((c) => {
              const blank = !c.inMonth && otherMonthDays === "blank";
              const date = isoToDate(c.iso);
              const holiday = !blank && Boolean(holidays?.has(c.iso));
              const holidayName = holiday && holidays instanceof Map ? holidays.get(c.iso) : undefined;
              // A public holiday is a day off, drawn as the weekend is.
              const off = isNonWorking(date) || holiday;
              // A blank neighbour's day still carries the band, so a range from the month before comes in from the edge.
              const hold = blank ? undefined : held?.get(c.iso);
              const stopped = Boolean(hold?.stops);
              const band = inRange(c.iso, range) && !stopped;
              const isStart = band && !blank && c.iso === range?.start;
              const isEnd = band && !blank && (c.iso === range?.end || isStart) && !(preview && c.iso === range?.end);
              const previewEnd = band && !blank && preview && c.iso === range?.end;
              const bandStart = c.iso === range?.start;
              const bandEnd = c.iso === range?.end;
              const today = !blank && c.iso === todayISO;
              const half = isEnd ? endHalf(c.iso, range) : null;
              const taken = blank ? undefined : booked?.find((b) => inRange(c.iso, b));
              const locked = lockBooked && taken !== undefined && bookedWhole(c.iso, taken);
              const Day = onDayClick && !blank && !locked && !stopped ? "button" : "span";
              const leave = locked && taken ? LEAVE_CLASSES[toTagColor(taken.color)] : null;
              const marked = markHolidays && holiday && !isNonWorking(date);
              return (
                <div
                  key={c.iso}
                  {...(pickable ? { role: "gridcell", "aria-selected": band } : {})}
                  className={cn(
                    "relative flex items-center justify-center",
                    cell,
                    off && !band && !marked && "bg-subtle",
                  )}
                >
                  {taken && !lockBooked ? (
                    <span
                      aria-hidden
                      data-booked={c.iso}
                      className={cn(
                        "absolute inset-x-0 top-1/2 h-7.5 -translate-y-1/2 bg-tag-ocean-bg",
                        c.iso === taken.start && "left-1 rounded-l-pill",
                        c.iso === taken.end && "right-1 rounded-r-pill",
                      )}
                    />
                  ) : null}
                  {band && !(bandStart && bandEnd) ? (
                    <span
                      aria-hidden
                      data-capsule={bandStart ? "start" : bandEnd ? "end" : "middle"}
                      className={cn(
                        "absolute inset-y-0 bg-accent-subtle",
                        bandStart
                          ? cn("right-0 rounded-l-pill", capsuleStart)
                          : bandEnd
                            ? cn("left-0 rounded-r-pill", capsuleEnd)
                            : "inset-x-0",
                      )}
                    />
                  ) : null}
                  {blank ? null : withTip(locked ? taken?.tip : undefined, hold?.tip ?? holidayName, (
                    <Day
                      {...(Day === "button"
                        ? {
                            type: "button" as const,
                            onClick: () => onDayClick?.(c.iso),
                            onMouseEnter: onDayHover ? () => onDayHover(c.iso) : undefined,
                            tabIndex: c.iso === tabStop ? 0 : -1,
                            "aria-label": labelOfDay(c.iso, [
                              ...(holidayName ? [holidayName] : []),
                              ...(hold ? [hold.tip] : []),
                              ...(taken ? [t("month.booked")] : []),
                            ]),
                            "aria-current": today ? ("date" as const) : undefined,
                            onKeyDown: (e: React.KeyboardEvent) => onDayKeyDown(e, c.iso),
                            // The band reaches for the focused day as it does for the one under the pointer.
                            onFocus: () => { setFocusedDay(c.iso); onDayHover?.(c.iso); },
                          }
                        : locked
                          ? {
                              onMouseEnter: onDayHover ? () => onDayHover(c.iso) : undefined,
                              "aria-label": labelOfDay(c.iso, [...(holidayName ? [holidayName] : []), t("month.booked")]),
                            }
                          : stopped
                            ? {
                                onMouseEnter: onDayHover ? () => onDayHover(c.iso) : undefined,
                                "aria-label": labelOfDay(c.iso, [hold!.tip]),
                              }
                          : {})}
                      data-held={hold ? (stopped ? "stopped" : "warned") : undefined}
                      data-day={c.iso}
                      data-booked-day={locked ? (taken?.pending ? "pending" : "approved") : undefined}
                      data-today={today || undefined}
                      className={cn(
                        "relative inline-flex items-center justify-center rounded-pill tabular-nums",
                        size === "md" ? "text-body" : "text-label",
                        circle,
                        Day === "button" && !isEnd && !band && !today && "hover:bg-mist",
                        half
                          ? "bg-card font-semibold text-primary ring-[1.5px] ring-accent ring-inset"
                          : isEnd
                          ? "bg-accent font-semibold text-on-accent"
                          : previewEnd
                            ? "bg-accent-subtle text-primary ring-[1.5px] ring-accent ring-inset"
                          : leave
                            ? cn("font-medium", taken?.pending ? leave.pending : leave.approved)
                          : stopped
                            ? "cursor-default font-normal text-tertiary line-through"
                          : today
                            ? "bg-accent-muted font-semibold text-accent-text"
                          : marked
                            ? "bg-accent-subtle font-normal text-accent-text"
                          : off && !band
                              ? "font-normal text-tertiary"
                              : c.inMonth
                                ? "font-normal text-primary"
                                : "font-normal text-disabled",
                      )}
                    >
                      {half ? (
                        <span
                          aria-hidden
                          data-half={half}
                          className={cn(
                            "pointer-events-none absolute inset-y-0 w-1/2 bg-accent-ring",
                            half === "left" ? "left-0 rounded-l-pill" : "right-0 rounded-r-pill",
                          )}
                        />
                      ) : null}
                      <span className="relative">{c.day}</span>
                      {hold && !stopped ? (
                        <span aria-hidden className="absolute bottom-1 size-1 rounded-pill bg-status-pending-icon" />
                      ) : null}
                    </Day>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
        {sixRows
          ? Array.from({ length: Math.max(0, 6 - weeks.length) }, (_, i) => <div key={`blank-${i}`} aria-hidden className={cell} />)
          : null}
      </div>
    </div>
  );
};

/** Many months in one row, each a small grid: the leave's working days, the days off, the rest. */
export const LeaveMonthsStrip: React.FC<{
  range: DayRange;
  isNonWorking: (d: Date) => boolean;
  className?: string;
}> = ({ range, isNonWorking, className }) => {
  const t = useTranslations("calendar");
  const weekStartsOn = useWeekStartsOn();
  const months = monthsOf(range);
  return (
    <div className={cn("grid grid-cols-7 gap-2.5 rounded-card border border-divider px-4 pt-3 pb-3.5", className)}>
      {months.map(({ year, month }) => (
        <div key={`${year}-${month}`} className="min-w-0">
          <p className="mb-1.5 text-hint font-medium text-secondary">{t(`months.short.${MONTH_KEYS[month]}`)}</p>
          <div className="grid grid-cols-7 gap-0.5">
            {monthWeeks(year, month, weekStartsOn).flat().map((c) => {
              if (!c.inMonth) return <span key={c.iso} className="aspect-square" />;
              const off = isNonWorking(isoToDate(c.iso));
              const leave = !off && inRange(c.iso, range);
              return (
                <span
                  key={c.iso}
                  data-leave={leave || undefined}
                  className={cn("aspect-square rounded-glyph", leave ? "bg-accent/45" : off ? "bg-divider" : "bg-mist")}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

/** A request's days, one month, two side by side, or many in a row — whichever fits. */
export const LeaveDays: React.FC<{
  range: DayRange;
  holidays?: ReadonlySet<string>;
  isNonWorking: (d: Date) => boolean;
}> = ({ range, holidays, isNonWorking }) => {
  const weekStartsOn = useWeekStartsOn();
  const layout = monthsLayout(range, weekStartsOn);
  const start = isoToDate(range.start);
  if (layout === "many") return <LeaveMonthsStrip range={range} isNonWorking={isNonWorking} />;
  if (layout === "one") {
    return (
      <LeaveMonthGrid year={start.getFullYear()} month={start.getMonth()} range={range} holidays={holidays} markHolidays
                      isNonWorking={isNonWorking} />
    );
  }
  const next = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  return (
    <div className="grid grid-cols-2 gap-3">
      <LeaveMonthGrid year={start.getFullYear()} month={start.getMonth()} range={range} holidays={holidays} markHolidays
                      isNonWorking={isNonWorking} size="sm" otherMonthDays="blank" className="px-2.5" />
      <LeaveMonthGrid year={next.getFullYear()} month={next.getMonth()} range={range} holidays={holidays} markHolidays
                      isNonWorking={isNonWorking} size="sm" otherMonthDays="blank" className="px-2.5" />
    </div>
  );
};
