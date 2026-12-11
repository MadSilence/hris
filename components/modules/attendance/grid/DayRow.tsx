"use client";

import type { FC, ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { formatMinutes, type AttendanceLogDay } from "@/models/attendance";
import { cellSpan, type Cell, type DayKind, type WeekCells } from "@/components/modules/attendance/lib";

/** One day's column, the gap included: the square is 28 wide inside it. */
export const COLUMN = 34;
const GAP = COLUMN - 28;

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
  /** The Missing hours tab: what was logged turns grey, what is owed is filled amber. */
  variant?: "hours" | "missing";
  /** Days ringed in the accent: a pick on the strip, the copied day. */
  ringed?: ReadonlySet<string>;
  /** Days drawn as picked: an accent ring on a light tint. */
  picked?: ReadonlySet<string>;
  /** What a screen reader says for a day's square: its date in words. */
  dayName: (day: AttendanceLogDay) => string;
  /** The tip's lines for a day; nothing for no tip. */
  tip?: (day: AttendanceLogDay) => ReactNode;
  /** A band's tip: its name, or the generic words for a leave whose type the reader may not see. */
  bandLabel: (cell: Extract<Cell, { kind: "band" }>) => string;
  onDayClick?: (day: AttendanceLogDay) => void;
  onDayPointerDown?: (day: AttendanceLogDay) => void;
  onDayPointerEnter?: (day: AttendanceLogDay) => void;
  /** The hours under each week; the Missing hours tab writes them only under a week with a gap. */
  weekLabel?: (week: WeekCells) => ReactNode;
  /** The tall square of the page and the strip, or a lower one. */
  size?: "row" | "strip";
};

const square = (
  look: DayKind,
  variant: "hours" | "missing",
  isPicked: boolean,
  isRinged: boolean,
): string => {
  if (isPicked) return "border-[1.5px] border-accent att-logged";
  if (variant === "missing") {
    if (look === "logged" || look === "over") return "bg-mist";
    if (look === "missing") return "att-missing-filled";
  }
  return cn(LOOK[look], isRinged && "outline outline-2 outline-offset-2 outline-accent");
};

/**
 * One row of days: a square per day, a band over a leave or holidays, the hours of each week under its days. The page's
 * grid draws one per person; the profile's strip draws one.
 */
export const DayRow: FC<DayRowProps> = ({
  weeks,
  variant = "hours",
  ringed,
  picked,
  tip,
  bandLabel,
  dayName,
  onDayClick,
  onDayPointerDown,
  onDayPointerEnter,
  weekLabel,
  size = "row",
}) => {
  const height = size === "row" ? "h-11" : "h-11";
  return (
    <div className="flex">
      {weeks.map((week, w) => {
        const days = week.cells.reduce((n, cell) => n + cellSpan(cell), 0);
        return (
          <div key={w} className="flex flex-col items-stretch gap-1" style={{ width: days * COLUMN }}>
            <div className="flex">
              {week.cells.map((cell) => {
                if (cell.kind === "band") {
                  const label = bandLabel(cell);
                  const first = cell.days[0];
                  if (cell.days.length === 1) {
                    return (
                      <div key={first.date} className="flex justify-center" style={{ width: COLUMN }}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className={cn("block w-7 rounded-control border border-field bg-card", height)} aria-label={label} />
                          </TooltipTrigger>
                          <TooltipContent>{label}</TooltipContent>
                        </Tooltip>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={first.date}
                      className={cn("flex items-center", height)}
                      style={{ width: cell.days.length * COLUMN, paddingLeft: GAP / 2, paddingRight: GAP / 2 }}
                    >
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="flex h-6.5 w-full min-w-0 items-center justify-center rounded-pill border border-field bg-card px-2 text-hint font-medium text-secondary">
                            {/* The flex box centres a short name; a long one is cut with an ellipsis, not on both sides. */}
                            <span className="min-w-0 truncate">{label}</span>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>{label}</TooltipContent>
                      </Tooltip>
                    </div>
                  );
                }
                const { day, look } = cell;
                const isPicked = picked?.has(day.date) ?? false;
                const isRinged = ringed?.has(day.date) ?? false;
                const body = (
                  <button
                    type="button"
                    tabIndex={onDayClick ? 0 : -1}
                    aria-label={dayName(day)}
                    className={cn(
                      "block w-7 rounded-control transition-colors",
                      height,
                      square(look, variant, isPicked, isRinged),
                      onDayClick ? "cursor-pointer" : "cursor-default",
                    )}
                    onClick={onDayClick ? (event) => {
                      // The row under it opens the person; a day decides for itself, so the click stops here.
                      event.stopPropagation();
                      onDayClick(day);
                    } : undefined}
                    onPointerDown={onDayPointerDown ? (event) => {
                      event.preventDefault();
                      onDayPointerDown(day);
                    } : undefined}
                    onPointerEnter={onDayPointerEnter ? () => onDayPointerEnter(day) : undefined}
                  />
                );
                const lines = tip?.(day);
                return (
                  <div key={day.date} className="flex justify-center" style={{ width: COLUMN }}>
                    {lines ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{body}</TooltipTrigger>
                        <TooltipContent>{lines}</TooltipContent>
                      </Tooltip>
                    ) : body}
                  </div>
                );
              })}
            </div>
            {weekLabel && (
              <span className="min-h-4 text-center text-hint font-medium tabular-nums text-secondary">{weekLabel(week)}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** The week's hours as the Hours tab writes them: amber when the week has a gap. */
export const weekHours = (week: WeekCells): ReactNode => (
  <span className={week.hasMissing ? "text-status-pending-text" : undefined}>{formatMinutes(week.loggedMinutes)}</span>
);
