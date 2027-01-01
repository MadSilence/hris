"use client";

import { isoToDate } from "@/lib/date";
import { useIsNonWorking } from "@/components/providers/CompanyDataProvider/useIsNonWorking";
import type { FC, ReactNode } from "react";
import { Fragment } from "react";
import { Calendar03Icon, Copy01Icon, PlusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { formatMinutes, type AttendanceLogDay } from "@/models/attendance";
import {
  cellSpan,
  daysOfWeek,
  holidayRun,
  joinedSpan,
  offersPlus,
  workweekSpan,
  type Cell,
  type DayKind,
  type WeekCells,
} from "@/components/modules/attendance/lib";

/** The width a day keeps when the days scroll sideways rather than fit. */
export const COLUMN = 34;
/** Narrower than this, the squares stop reading as squares: the days keep this width and scroll instead. */
export const MIN_COLUMN = 20;
/** The least space between two squares. */
const GAP = 4;

/** A leave this short has no room for its name: the band shows the time-off icon, the name is on hover. */
const SHORT_LEAVE_DAYS = 2;

const LOOK: Record<DayKind, string> = {
  logged: "att-logged",
  over: "att-over",
  missing: "att-missing",
  today: "att-today",
  future: "att-future",
  quiet: "att-future",
  off: "bg-subtle",
  outside: "bg-subtle opacity-50",
};

export type DayRowProps = {
  weeks: WeekCells[];
  /** One day's width — the header above uses the same. */
  column: number;
  /** The Missing hours tab: what was logged turns grey, what is owed is filled amber. */
  variant?: "hours" | "missing";
  /** Days ringed in the accent: the day open in the card. */
  ringed?: ReadonlySet<string>;
  /** Days picked to log or to copy to: the accent fill with a white tick. */
  picked?: ReadonlySet<string>;
  /** The day whose hours are being copied: it keeps its fill and shows the copy icon. */
  copying?: string | null;
  /** A day with no hours shows a + — for a reader who may log it. */
  plus?: boolean;
  /** What a screen reader says for a day's square: its date in words. */
  dayName: (day: AttendanceLogDay) => string;
  /** The tip's lines for a day; nothing for no tip. */
  tip?: (day: AttendanceLogDay) => ReactNode;
  /** A band's name: the leave type, or the generic words for a leave whose type the reader may not see. */
  bandLabel: (cell: Extract<Cell, { kind: "band" }>) => string;
  /** The hover of a band — its dates and name. */
  bandTip: (cell: Extract<Cell, { kind: "band" }>) => string;
  /** The hover of a holiday: the dates of its run and their names. */
  holidayTip: (run: { from: string; to: string; names: string[] }) => string;
  /** The page's words over the days before someone's first day; without it those days are drawn faded. */
  joinedLabel?: (date: string) => string;
  onDayClick?: (day: AttendanceLogDay) => void;
  onDayPointerDown?: (day: AttendanceLogDay, event: { shiftKey: boolean }) => void;
  onDayPointerEnter?: (day: AttendanceLogDay) => void;
  /** The day pressed with no pointer — Enter, Space, a screen reader — where the pointer has its own handlers. */
  onDayKeyPress?: (day: AttendanceLogDay, event: { shiftKey: boolean }) => void;
  /** The hours of each week, under its Monday to Friday; the Missing hours tab writes them only under a week with a gap. */
  weekLabel?: (week: WeekCells) => ReactNode;
  /**
   * `row`: the page's grid — low squares, the weekend one grey block behind its days, the week's hours inside the row.
   * `strip`: the profile — tall squares, each day its own, the week's hours under a bracket.
   */
  size?: "row" | "strip";
};

const square = (
  look: DayKind,
  variant: "hours" | "missing",
  isPicked: boolean,
  isRinged: boolean,
): string => {
  if (isPicked) return "bg-accent";
  if (variant === "missing") {
    if (look === "logged" || look === "over") return "bg-mist";
    if (look === "missing") return "att-missing-filled";
  }
  return cn(LOOK[look], isRinged && "outline outline-2 outline-offset-2 outline-accent");
};

/**
 * One row of days: a square per day, a band over a leave, the hours of each week under its working days. The page's
 * grid draws one per person; the profile's strip draws one.
 */
export const DayRow: FC<DayRowProps> = ({
  weeks,
  column,
  variant = "hours",
  ringed,
  picked,
  copying = null,
  plus = false,
  tip,
  bandLabel,
  bandTip,
  holidayTip,
  joinedLabel,
  dayName,
  onDayClick,
  onDayPointerDown,
  onDayPointerEnter,
  onDayKeyPress,
  weekLabel,
  size = "row",
}) => {
  const isNonWorking = useIsNonWorking();
  const row = size === "row";
  const squareWidth = Math.min(row ? 26 : 28, column - GAP);
  const allDays = weeks.flatMap(daysOfWeek);
  const allCells = weeks.flatMap((week) => week.cells);
  const clickable = Boolean(onDayClick || onDayPointerDown);
  const joined = row && joinedLabel ? joinedSpan(allDays, isNonWorking) : null;
  const lead = joined?.lead ?? 0;

  /**
   * A day not worked by the calendar — the weekend, a holiday — drawn as the grey behind the row; one with hours keeps
   * the grey, its square on it. Before someone's first day only the company's days off are grey: the rest is where the label goes.
   */
  const isOff = (at: number): boolean => {
    const cell = allCells[at];
    if (cell?.kind !== "day") return false;
    if (at < lead) return isNonWorking(isoToDate(cell.day.date));
    return cell.day.employed && !cell.day.workingDay;
  };

  const holidayHover = (day: AttendanceLogDay, body: ReactNode) => {
    const run = holidayRun(allDays, day.date);
    if (!run) return body;
    return (
      <Tooltip>
        <TooltipTrigger asChild>{body}</TooltipTrigger>
        <TooltipContent>{holidayTip(run)}</TooltipContent>
      </Tooltip>
    );
  };

  const band = (cell: Extract<Cell, { kind: "band" }>) => {
    const label = bandLabel(cell);
    const first = cell.days[0];
    const short = cell.days.length <= SHORT_LEAVE_DAYS;
    return (
      <div
        key={first.date}
        className={cn("flex", row ? "h-6.5" : "h-11 items-center")}
        style={{ width: cell.days.length * column, paddingLeft: (column - squareWidth) / 2, paddingRight: (column - squareWidth) / 2 }}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className={cn(
                "flex w-full min-w-0 items-center justify-center rounded-pill border border-field bg-card text-hint font-medium text-secondary",
                row ? "h-full px-2" : "h-11 px-2",
              )}
              aria-label={bandTip(cell)}
            >
              {short ? (
                <Icon icon={Calendar03Icon} size="sm" />
              ) : (
                // The flex box centres a short name; a long one is cut with an ellipsis, not on both sides.
                <span className="min-w-0 truncate">{label}</span>
              )}
            </span>
          </TooltipTrigger>
          <TooltipContent>{bandTip(cell)}</TooltipContent>
        </Tooltip>
      </div>
    );
  };

  const offBlock = (cell: Extract<Cell, { kind: "day" }>, at: number) => {
    const { day } = cell;
    if (row) {
      // The weekend and holidays are one grey block behind their days, rounded only where the block ends.
      const joinsBefore = isOff(at - 1);
      const joinsAfter = isOff(at + 1);
      return (
        <Fragment key={day.date}>
          {holidayHover(
            day,
            <div
              aria-label={dayName(day)}
              className={cn("h-13 bg-subtle", !joinsBefore && "rounded-l-control", !joinsAfter && "rounded-r-control")}
              style={{ width: column }}
            />,
          )}
        </Fragment>
      );
    }
    return (
      <div key={day.date} className="flex justify-center" style={{ width: column }}>
        {holidayHover(
          day,
          <span aria-label={dayName(day)} className="block h-11 rounded-control bg-subtle" style={{ width: squareWidth }} />,
        )}
      </div>
    );
  };

  const dayCell = (cell: Extract<Cell, { kind: "day" }>, at: number) => {
    const { day, look } = cell;
    const onGrey = isOff(at);
    const isPicked = picked?.has(day.date) ?? false;
    const isRinged = ringed?.has(day.date) ?? false;
    const showsPlus = plus && !isPicked && offersPlus(look) && variant === "hours";
    const body = (
      <button
        type="button"
        tabIndex={clickable ? 0 : -1}
        aria-label={dayName(day)}
        aria-pressed={picked ? isPicked : undefined}
        className={cn(
          "flex items-center justify-center rounded-control transition-colors",
          row ? "h-6.5" : onGrey ? "h-10" : "h-11",
          square(look, variant, isPicked, isRinged),
          // The lift says "this day can be edited": only the profile's strip edits, the page opens the person.
          clickable ? cn("cursor-pointer", !row && "att-lift") : "cursor-default",
        )}
        style={{ width: onGrey && !row ? squareWidth - 4 : squareWidth }}
        onClick={onDayClick ? (event) => {
          // The row under it opens the person; a day decides for itself, so the click stops here.
          event.stopPropagation();
          onDayClick(day);
        } : onDayKeyPress ? (event) => {
          // A click with no pointer behind it counts zero presses; the pointer's own was answered on its way down.
          if (event.detail === 0) onDayKeyPress(day, { shiftKey: event.shiftKey });
        } : undefined}
        onPointerDown={onDayPointerDown ? (event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          onDayPointerDown(day, { shiftKey: event.shiftKey });
        } : undefined}
        onPointerEnter={onDayPointerEnter ? () => onDayPointerEnter(day) : undefined}
      >
        {isPicked ? (
          <Icon icon={Tick02Icon} size="sm" strokeWidth={2} className="size-3 text-on-accent" />
        ) : copying === day.date ? (
          <Icon icon={Copy01Icon} size="sm" className="size-3.5 text-accent-text" />
        ) : showsPlus ? (
          <Icon icon={PlusSignIcon} size="sm" className="size-3.5 text-status-pending-text" />
        ) : null}
      </button>
    );
    const lines = tip?.(day);
    const shown = lines ? (
      <Tooltip>
        <TooltipTrigger asChild>{body}</TooltipTrigger>
        <TooltipContent>{lines}</TooltipContent>
      </Tooltip>
    ) : body;
    if (onGrey && row) {
      return (
        <div
          key={day.date}
          className={cn(
            "flex h-13 justify-center bg-subtle pt-1.25",
            !isOff(at - 1) && "rounded-l-control",
            !isOff(at + 1) && "rounded-r-control",
          )}
          style={{ width: column }}
        >
          {shown}
        </div>
      );
    }
    if (onGrey) {
      return (
        <div key={day.date} className="flex justify-center" style={{ width: column }}>
          <span className="flex h-11 items-center justify-center rounded-control bg-subtle" style={{ width: squareWidth }}>{shown}</span>
        </div>
      );
    }
    return (
      <div key={day.date} className={cn("flex justify-center", row && "h-13 pt-1.25")} style={{ width: column }}>
        {shown}
      </div>
    );
  };

  // Cells, not days: a band is one cell over several days, and the grey blocks look up their neighbouring cells.
  let at = 0;
  let dayAt = 0;
  return (
    <div className="relative flex">
      {weeks.map((week, w) => {
        const days = week.cells.reduce((n, cell) => n + cellSpan(cell), 0);
        // A week wholly before someone's first day has no hours to sum: the label says why.
        const beforeJoining = dayAt + days <= lead;
        dayAt += days;
        const workweek = weekLabel && !beforeJoining ? workweekSpan(week, isNonWorking) : null;
        const label = workweek && weekLabel ? weekLabel(week) : null;
        return (
          <div key={w} className={cn("relative flex flex-col", !row && "gap-2")} style={{ width: days * column }}>
            <div className="flex">
              {week.cells.map((cell) => {
                const index = at++;
                if (cell.kind === "band") {
                  return row ? (
                    <div key={cell.days[0].date} className="h-13 pt-1.25">{band(cell)}</div>
                  ) : band(cell);
                }
                // A day off is a square too where days can be picked: a worked Saturday is logged, ranged and copied to
                // like any other day.
                if (index < lead) {
                  return isNonWorking(isoToDate(cell.day.date))
                    ? offBlock(cell, index)
                    : <div key={cell.day.date} className="h-13" style={{ width: column }} />;
                }
                if (cell.look === "off" && !clickable) return offBlock(cell, index);
                return dayCell(cell, index);
              })}
            </div>
            {workweek && (row ? (
              <span
                className="pointer-events-none absolute top-8 h-4 text-center text-hint font-medium tabular-nums text-secondary"
                style={{ left: workweek.start * column, width: workweek.span * column }}
              >
                {label}
              </span>
            ) : (
              // A thin bracket across the working days, so the total reads as the week's and not one day's.
              <span
                className={cn(
                  "relative min-h-5.5 border-t border-divider pt-1.25 text-center text-hint font-medium tabular-nums text-secondary",
                  "before:absolute before:-top-1.25 before:left-0 before:h-1.25 before:w-px before:bg-divider",
                  "after:absolute after:-top-1.25 after:right-0 after:h-1.25 after:w-px after:bg-divider",
                )}
                style={{
                  marginLeft: workweek.start * column + (column - squareWidth) / 2,
                  width: workweek.span * column - (column - squareWidth),
                }}
              >
                {label}
              </span>
            ))}
          </div>
        );
      })}
      {joined && joinedLabel && (
        <span
          className="pointer-events-none absolute top-1.25 flex h-6.5 items-center justify-center whitespace-nowrap text-hint text-tertiary"
          style={{ left: joined.start * column, width: joined.span * column }}
        >
          {joinedLabel(joined.joined)}
        </span>
      )}
    </div>
  );
};

/** The week's hours as the Timesheets tab writes them: amber when the week has a gap, a dash when it asked for nothing. */
export const weekHours = (week: WeekCells): ReactNode => {
  if (week.normMinutes === 0 && week.loggedMinutes === 0) return <span className="text-tertiary">—</span>;
  return <span className={week.hasMissing ? "text-status-pending-text" : undefined}>{formatMinutes(week.loggedMinutes)}</span>;
};
