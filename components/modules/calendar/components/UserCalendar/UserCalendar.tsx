"use client";

import {
  dateToISO,
  isoToDate,
  partsToISO as toISO,
  useDateFormatter,
  useDisplayLocale,
  useWeekStartsOn,
} from "@/lib/date";
import { MONTH_KEYS, expandSpanToDays, nonWorkingDayTest } from "@/components/modules/calendar/lib/dateRange";
import { useTranslations } from "next-intl";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";

import { FC, KeyboardEvent, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import type { CSSProperties } from "react";
import { leaveVars } from "@/lib/theme/leave";

export type CalendarHolidayEvent = {
  id: string;
  name: string;
  date: string;
  calendarName?: string | null;
};

export type CalendarTimeOffEvent = {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  tone: "approved" | "pending";
  /** The leave type's tag colour (SPEC § 13.13); gray when it is not known. */
  color?: string | null;
};

/**
 * One day, as the grid already knows it. Handed to `renderDay` so a caller never
 * re-derives "is this a holiday, is it leave" from data the calendar is holding in front of it.
 */
export type CalendarDayInfo = {
  iso: string;
  inMonth: boolean;
  isWeekend: boolean;
  isToday: boolean;
  isHoliday: boolean;
  isTimeOff: boolean;
};

type Props = {
  holidays: CalendarHolidayEvent[];
  timeOff: CalendarTimeOffEvent[];
  isLoading?: boolean;
  variant?: "full" | "compact";
  /** Optional control rendered at the right edge of the toolbar (e.g. "Request time off"). */
  headerAction?: ReactNode;
  /**
   * Called when the user picks a day (click → same start/end) or drags across days. Enabling this
   * turns day cells into a selectable range. Dates are inclusive ISO strings (YYYY-MM-DD).
   */
  onSelectRange?: (startISO: string, endISO: string) => void;
  /**
   * The span drawn as picked, after the drag has finished — `onSelectRange` reports it, this keeps it
   * on screen. A single day is `start === end`. The run is one soft band per week row, and its first and last
   * day carry their number in a soft circle, so a span of one and a span of five are the same kind of thing.
   */
  selectedRange?: { start: string; end: string } | null;
  /**
   * The toolbar's shape. `grouped` — the month, `Today` and the arrows together on the left, the
   * action on the right. `split` — an arrow at each edge with the month centred between them: a
   * stepper, for a grid read one month at a time; `Today` sits in a row under it, shown only away
   * from the current month.
   */
  toolbar?: "grouped" | "split";
  /** Extra content inside every day cell — Attendance draws the hours recorded on the day. */
  renderDay?: (day: CalendarDayInfo) => ReactNode;
  /** Told the visible month (`yyyy-MM`) on mount and on every step — Attendance reads the month's log. */
  onMonthChange?: (month: string) => void;
  /** The month (`yyyy-MM`) the grid opens on; today's when absent — a pay period's "Open attendance" passes its own. */
  initialMonth?: string;
  /**
   * Drawn under the grid, given every day on screen — every week row, leading and trailing days
   * included. For the summary of a month a caller cannot otherwise write: the visible month is this
   * component's own state.
   */
  footer?: (visibleDays: CalendarDayInfo[]) => ReactNode;
};

/** In `Date.getDay()` order; the header starts on the company's first day. Labels: the catalogue's `weekdays.short.*`. */
const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

/** How far a weekday sits from the company's first day of the week (`useWeekStartsOn`). */
const weekdayOffset = (jsDay: number, weekStartsOn: number) => (jsDay - weekStartsOn + 7) % 7;

/** How many week-rows a month spans, leading and trailing days of its neighbours included. */
const weeksInMonth = (year: number, month: number, weekStartsOn: number) =>
  Math.ceil((weekdayOffset(new Date(year, month, 1).getDay(), weekStartsOn) + new Date(year, month + 1, 0).getDate()) / 7);

type DayCell = {
  iso: string;
  dayNumber: number;
  inMonth: boolean;
  isWeekend: boolean;
  isToday: boolean;
  dayHolidays: CalendarHolidayEvent[];
};

type TimeOffSegment = {
  id: string;
  label: string;
  tone: CalendarTimeOffEvent["tone"];
  color?: string | null;
  startCol: number; // 0..6 within the week
  endCol: number; // 0..6 within the week
  continuesLeft: boolean;
  continuesRight: boolean;
  lane: number;
};

/**
 * A leave bar as the company calendar draws one (K01, `lib/theme/leave.ts`): approved is the policy's leave fill with
 * its text colour, pending white under a 1.5 px dashed edge — so the two differ in print too.
 */
const timeOffStyle = (tone: CalendarTimeOffEvent["tone"], color?: string | null): CSSProperties => {
  const leave = leaveVars(color);
  if (tone === "approved") return { backgroundColor: leave.fill, borderColor: leave.fill, color: leave.text };
  return {
    backgroundColor: "var(--surface-card)",
    borderColor: leave.edge,
    borderStyle: "dashed",
    color: leave.text,
  };
};

type Range = { start: string; end: string } | null;

/**
 * A range being chosen: where it started and the day it reaches now. The pointer's drag and the keyboard's pick are
 * the same thing — one state, one Mist preview, one report — and differ only in what ends them: the pointer's
 * release, or a second Enter / Space.
 */
type Pick = { anchor: string; hover: string; by: "pointer" | "keyboard" };

/** A pick as the inclusive range it covers, whichever way it was made. */
const rangeOfPick = ({ anchor, hover }: Pick) =>
  anchor <= hover ? { start: anchor, end: hover } : { start: hover, end: anchor };

/** `yyyy-MM-dd` moved by a number of days, through local dates (no UTC shift across a DST change). */
const addDays = (iso: string, days: number) => {
  const d = isoToDate(iso);
  d.setDate(d.getDate() + days);
  return dateToISO(d);
};

/** The same day of the month a number of months away, kept inside that month (31 Jan → 28 Feb). */
const addMonths = (iso: string, months: number) => {
  const d = isoToDate(iso);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + months + 1, 0).getDate();
  return dateToISO(new Date(d.getFullYear(), d.getMonth() + months, Math.min(d.getDate(), lastDay)));
};

/** The columns a range covers in one week row, or null when it does not touch it. */
const bandInWeek = (week: DayCell[], range: Range): { start: number; len: number } | null => {
  if (!range) return null;
  const cols = week.map((c, i) => (c.iso >= range.start && c.iso <= range.end ? i : -1)).filter((i) => i >= 0);
  return cols.length ? { start: cols[0], len: cols[cols.length - 1] - cols[0] + 1 } : null;
};

/** The first and last day of a range carry their number in a soft accent circle. */
const isRangeEnd = (iso: string, range: Range) => Boolean(range && (iso === range.start || iso === range.end));

/**
 * Lays out the time-off events overlapping one week as continuous bars: each event is clipped to the
 * week's [start,end], turned into a column span, and packed into lanes so bars never overlap. Events
 * spanning past a week edge are flagged so their corners stay square (implying continuation).
 */
function buildWeekSegments(weekCells: DayCell[], timeOff: CalendarTimeOffEvent[]): TimeOffSegment[] {
  const weekStart = weekCells[0].iso;
  const weekEnd = weekCells[weekCells.length - 1].iso;

  const raw = timeOff
    .filter((t) => t.startDate <= weekEnd && t.endDate >= weekStart)
    .map((t) => {
      const segStartISO = t.startDate < weekStart ? weekStart : t.startDate;
      const segEndISO = t.endDate > weekEnd ? weekEnd : t.endDate;
      const startCol = weekCells.findIndex((c) => c.iso === segStartISO);
      const endCol = weekCells.findIndex((c) => c.iso === segEndISO);
      return {
        id: t.id,
        label: t.label,
        tone: t.tone,
        color: t.color,
        startCol,
        endCol,
        continuesLeft: t.startDate < weekStart,
        continuesRight: t.endDate > weekEnd,
      };
    })
    .filter((s) => s.startCol !== -1 && s.endCol !== -1)
    .sort((a, b) => a.startCol - b.startCol || a.endCol - b.endCol);

  // Greedy lane packing: reuse the first lane whose last bar ended before this one starts.
  const laneEnds: number[] = [];
  return raw.map((s) => {
    let lane = laneEnds.findIndex((end) => end < s.startCol);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(s.endCol);
    } else {
      laneEnds[lane] = s.endCol;
    }
    return { ...s, lane };
  });
}

export const UserCalendar: FC<Props> = ({
  holidays,
  timeOff,
  isLoading = false,
  variant = "full",
  headerAction,
  onSelectRange,
  selectedRange = null,
  toolbar = "grouped",
  renderDay,
  onMonthChange,
  initialMonth,
  footer,
}) => {
  const t = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const compact = variant === "compact";
  const selectable = Boolean(onSelectRange);
  const gridClass = "grid grid-cols-7";
  // The company's own week, not a hardcoded Saturday/Sunday — shared with the company board so the
  // two calendars cannot drift apart, and matching what the backend counts.
  const { company } = useCompanyData();
  const isNonWorkingDay = useMemo(() => nonWorkingDayTest(company?.workingDays), [company?.workingDays]);
  // The grid starts on the company's first day of the week, as every calendar does.
  const weekStartsOn = useWeekStartsOn();
  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => WEEKDAYS[(weekStartsOn + i) % 7]),
    [weekStartsOn],
  );
  // Memoised so the month grid's useMemo does not see a new Date identity on every render.
  const today = useMemo(() => new Date(), []);
  // Without this the grid opened on today and told the tab so on mount, undoing the month it was asked to open on
  // (the walk of 2026-12-02: "Open attendance" at October showed December).
  const [cursor, setCursor] = useState(() => {
    const asked = initialMonth && /^\d{4}-(0[1-9]|1[0-2])$/.test(initialMonth) ? initialMonth : null;
    return asked
      ? { year: Number(asked.slice(0, 4)), month: Number(asked.slice(5, 7)) - 1 }
      : { year: today.getFullYear(), month: today.getMonth() };
  });

  useEffect(() => {
    onMonthChange?.(`${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}`);
  }, [cursor, onMonthChange]);

  // The range being chosen, by the pointer or the keyboard; resolved to a range by `finishPick`.
  const [drag, setDrag] = useState<Pick | null>(null);
  const selRange = drag ? rangeOfPick(drag) : null;

  const finishPick = useCallback(
    (pick: Pick) => {
      const { start, end } = rangeOfPick(pick);
      setDrag(null);
      onSelectRange?.(start, end);
    },
    [onSelectRange],
  );

  useEffect(() => {
    // Only a pointer's pick ends on a release: a keyboard pick ends on its own second Enter, and a click
    // elsewhere on the page must not commit it.
    if (!drag || drag.by !== "pointer") return;
    // The range used to be reported from inside the setDrag updater. React runs updaters during
    // the render phase, so calling the parent's setState from there warned about updating one
    // component while rendering another. The effect re-subscribes whenever `drag` changes, so the
    // closure already holds the current value — no updater needed.
    const finish = () => finishPick(drag);
    window.addEventListener("pointerup", finish);
    return () => window.removeEventListener("pointerup", finish);
  }, [drag, finishPick]);

  const holidaysByDay = useMemo(() => {
    const map = new Map<string, CalendarHolidayEvent[]>();
    for (const h of holidays) {
      const list = map.get(h.date) ?? [];
      list.push(h);
      map.set(h.date, list);
    }
    return map;
  }, [holidays]);

  // Which days a run of leave covers. The bars are laid out per week from the spans themselves, so
  // this exists only for `renderDay` — through the shared expander, like every other
  // walk over a span in this module.
  // The labels too, keyed by day, so a day cell can name the leave it holds to a screen reader.
  const timeOffByDay = useMemo(() => {
    const byDay = new Map<string, string[]>();
    for (const t of timeOff) {
      for (const iso of expandSpanToDays(t.startDate, t.endDate)) byDay.set(iso, [...(byDay.get(iso) ?? []), t.label]);
    }
    return byDay;
  }, [timeOff]);
  const timeOffDates = useMemo(() => new Set(timeOffByDay.keys()), [timeOffByDay]);

  // As many week-rows as the visible month touches — four to six. The grid used to be a fixed six,
  // so a month that fits in five drew a whole extra week of the next one.
  const weekCount = weeksInMonth(cursor.year, cursor.month, weekStartsOn);

  const weeks = useMemo<DayCell[][]>(() => {
    const { year, month } = cursor;
    const firstOffset = weekdayOffset(new Date(year, month, 1).getDay(), weekStartsOn);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const rows = weeksInMonth(year, month, weekStartsOn);

    const cells: DayCell[] = Array.from({ length: rows * 7 }).map((_, i) => {
      const dayNum = i - firstOffset + 1;
      const inMonth = dayNum >= 1 && dayNum <= daysInMonth;
      const date = new Date(year, month, dayNum);
      const iso = toISO(date.getFullYear(), date.getMonth(), date.getDate());
      const isWeekend = isNonWorkingDay(date);
      const isToday = iso === toISO(today.getFullYear(), today.getMonth(), today.getDate());
      return { iso, dayNumber: date.getDate(), inMonth, isWeekend, isToday, dayHolidays: holidaysByDay.get(iso) ?? [] };
    });

    return Array.from({ length: rows }).map((_, w) => cells.slice(w * 7, w * 7 + 7));
  }, [cursor, holidaysByDay, today, isNonWorkingDay, weekStartsOn]);

  const dayInfo = useMemo<CalendarDayInfo[][]>(
    () =>
      weeks.map((week) =>
        week.map((cell) => ({
          iso: cell.iso,
          inMonth: cell.inMonth,
          isWeekend: cell.isWeekend,
          isToday: cell.isToday,
          isHoliday: cell.dayHolidays.length > 0,
          isTimeOff: timeOffDates.has(cell.iso),
        })),
      ),
    [weeks, timeOffDates],
  );

  const goPrev = () =>
    setCursor((c) => (c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 }));
  const goNext = () =>
    setCursor((c) => (c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 }));
  const goToday = () => setCursor({ year: today.getFullYear(), month: today.getMonth() });
  const isCurrentMonth = cursor.year === today.getFullYear() && cursor.month === today.getMonth();

  const monthTitle = t("period.month", {
    month: t(`months.long.${MONTH_KEYS[cursor.month]}`),
    year: String(cursor.year),
  });

  // ── The keyboard. One day cell is in the tab order — the roving tab stop — and the arrows move it. It sits on the
  // day last focused while that day is in the visible month; otherwise on the picked range's start, today, or the
  // first of the month, whichever is shown.
  const formatDate = useDateFormatter();
  const locale = useDisplayLocale();
  const weekdayName = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long" }), [locale]);
  const eventList = useMemo(() => new Intl.ListFormat(locale, { type: "conjunction" }), [locale]);
  const gridRef = useRef<HTMLDivElement>(null);
  const [focusedDay, setFocusedDay] = useState<string | null>(null);
  // Set when a key moved the focus, so the effect below moves the DOM focus after the render — the month may have
  // changed, and the cell the focus goes to did not exist before it.
  const focusAfterRender = useRef(false);
  const visibleMonth = toISO(cursor.year, cursor.month, 1).slice(0, 7);
  const todayISO = toISO(today.getFullYear(), today.getMonth(), today.getDate());
  const tabStop = [focusedDay, selectedRange?.start, todayISO].find((iso) => iso?.startsWith(visibleMonth))
    ?? toISO(cursor.year, cursor.month, 1);

  useEffect(() => {
    if (!focusAfterRender.current || !focusedDay) return;
    const cell = gridRef.current?.querySelector<HTMLElement>(`[data-day="${focusedDay}"]`);
    if (!cell) return; // still loading: the cell comes with a later render
    focusAfterRender.current = false;
    cell.focus();
  }, [focusedDay, weeks, isLoading]);

  /** Moves the focus to a day, and the visible month with it; while a keyboard pick is open the pick follows. */
  const moveFocus = (from: string, to: string, extend: boolean) => {
    const date = isoToDate(to);
    if (date.getFullYear() !== cursor.year || date.getMonth() !== cursor.month) {
      setCursor({ year: date.getFullYear(), month: date.getMonth() });
    }
    focusAfterRender.current = true;
    setFocusedDay(to);
    setDrag((d) => {
      if (d) return d.by === "keyboard" ? { ...d, hover: to } : d;
      // Shift with a move opens a pick from the day the focus left, as Shift does in a text selection.
      return extend ? { anchor: from, hover: to, by: "keyboard" } : null;
    });
  };

  const onDayKeyDown = (e: KeyboardEvent<HTMLDivElement>, iso: string) => {
    const column = weekdayOffset(isoToDate(iso).getDay(), weekStartsOn);
    const target = (() => {
      switch (e.key) {
        case "ArrowLeft": return addDays(iso, -1);
        case "ArrowRight": return addDays(iso, 1);
        case "ArrowUp": return addDays(iso, -7);
        case "ArrowDown": return addDays(iso, 7);
        case "Home": return addDays(iso, -column);
        case "End": return addDays(iso, 6 - column);
        case "PageUp": return addMonths(iso, -1);
        case "PageDown": return addMonths(iso, 1);
        default: return null;
      }
    })();
    if (target) {
      e.preventDefault();
      moveFocus(iso, target, e.shiftKey);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!drag) setDrag({ anchor: iso, hover: iso, by: "keyboard" });
      else if (drag.by === "keyboard") finishPick({ ...drag, hover: iso });
      return;
    }
    if (e.key === "Escape" && drag) {
      e.preventDefault();
      e.stopPropagation();
      setDrag(null);
    }
  };

  /** What a screen reader says for a day: the full date, then the holidays and the leave on it. */
  const dayLabel = (cell: DayCell) => {
    const day = t("userCalendar.day", {
      weekday: weekdayName.format(isoToDate(cell.iso)),
      date: formatDate(cell.iso, { style: "long" }),
    });
    const events = [...cell.dayHolidays.map((h) => h.name), ...(timeOffByDay.get(cell.iso) ?? [])];
    return events.length ? t("userCalendar.dayWithEvents", { day, events: eventList.format(events) }) : day;
  };

  const cellMinH = compact ? "min-h-[72px]" : "min-h-[104px]";
  const monthClass = compact ? "text-body font-semibold text-primary" : "text-section-title text-primary";

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Toolbar — month name + navigation grouped on the left; optional action on the right.
          Wraps: the action slot holds up to four buttons and below ~1100px the last one used to
          run off the right edge instead of dropping to a second row. */}
      {toolbar === "split" ? (
        <div className="flex-none pb-4">
          <div className="flex items-center justify-between gap-2">
            <Button type="button" variant="secondary" size="icon-sm" aria-label={t("userCalendar.previousMonth")} onClick={goPrev}>
              <Icon icon={ArrowLeft01Icon} size="sm" />
            </Button>
            <h2 className={monthClass}>
              {monthTitle}
            </h2>
            <Button type="button" variant="secondary" size="icon-sm" aria-label={t("userCalendar.nextMonth")} onClick={goNext}>
              <Icon icon={ArrowRight01Icon} size="sm" />
            </Button>
          </div>
          {/* Its own row rather than a third thing in the stepper, which would push the month off
              centre. Today appears only away from the current month, where there is somewhere to go. */}
          {headerAction || !isCurrentMonth ? (
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              {!isCurrentMonth && (
                <Button type="button" variant="secondary" size="sm" onClick={goToday}>
                  {tCommon("values.today")}
                </Button>
              )}
              {headerAction}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-none flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-4">
          <div className="flex items-center gap-3">
            <h2 className={monthClass}>
              {monthTitle}
            </h2>
            <div className="flex items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={goToday}>
                {tCommon("values.today")}
              </Button>
              <Button type="button" variant="secondary" size="icon-sm" aria-label={t("userCalendar.previousMonth")} onClick={goPrev}>
                <Icon icon={ArrowLeft01Icon} size="sm" />
              </Button>
              <Button type="button" variant="secondary" size="icon-sm" aria-label={t("userCalendar.nextMonth")} onClick={goNext}>
                <Icon icon={ArrowRight01Icon} size="sm" />
              </Button>
            </div>
          </div>
          {headerAction ? (
            <div className="flex flex-wrap items-center gap-2">{headerAction}</div>
          ) : null}
        </div>
      )}

      {/* Grid — light dividers, no outer border. */}
      <div
        ref={gridRef}
        className="min-h-0 flex-1 overflow-y-auto"
        {...(selectable ? { role: "grid", "aria-label": monthTitle, "aria-busy": isLoading || undefined } : {})}
      >
        {/* Weekday header */}
        <div className={`${gridClass} border-b border-divider`} role={selectable ? "row" : undefined}>
          {weekdays.map((d) => (
            <div
              key={d}
              role={selectable ? "columnheader" : undefined}
              className="border-r border-divider px-2 py-2 text-center text-hint font-medium text-tertiary last:border-r-0"
            >
              {t(`weekdays.short.${d}`)}
            </div>
          ))}
        </div>

        {isLoading ? (
          Array.from({ length: weekCount }).map((_, w) => (
            <div key={`cal-skel-${w}`} className={gridClass}>
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className={`${cellMinH} border-b border-r border-divider p-2 last:border-r-0`}
                >
                  <Skeleton className="h-4 w-5" />
                </div>
              ))}
            </div>
          ))
        ) : (
          weeks.map((week, wIdx) => {
            const segments = buildWeekSegments(week, timeOff);
            const weekInfo = dayInfo[wIdx];
            // The drag in progress wins over the range already picked: it is what the hand is doing.
            const band = selRange ?? selectedRange;
            const weekBand = bandInWeek(week, band);
            return (
              <div key={`week-${wIdx}`} className={`relative ${gridClass}`} role={selectable ? "row" : undefined}>
                {week.map((cell, dIdx) => {
                  const holiday = cell.dayHolidays[0];
                  const holidayTitle = cell.dayHolidays
                    .map((h) => (h.calendarName ? `${h.name} · ${h.calendarName}` : h.name))
                    .join("\n");
                  return (
                    <div
                      key={cell.iso}
                      {...(selectable
                        ? {
                            role: "gridcell",
                            "data-day": cell.iso,
                            tabIndex: cell.iso === tabStop ? 0 : -1,
                            "aria-selected": Boolean(band && cell.iso >= band.start && cell.iso <= band.end),
                            "aria-current": cell.isToday ? ("date" as const) : undefined,
                            "aria-label": dayLabel(cell),
                            onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => onDayKeyDown(e, cell.iso),
                            onFocus: () => setFocusedDay(cell.iso),
                          }
                        : {})}
                      onPointerDown={selectable ? (e) => {
                        e.preventDefault();
                        setFocusedDay(cell.iso);
                        setDrag({ anchor: cell.iso, hover: cell.iso, by: "pointer" });
                      } : undefined}
                      onPointerEnter={selectable ? () => setDrag((d) => (d?.by === "pointer" ? { ...d, hover: cell.iso } : d)) : undefined}
                      className={[
                        cellMinH,
                        // Not `last:border-r-0`: the time-off overlay below is the row's last child,
                        // so Sunday never matched it and kept an outer border.
                        "border-b border-divider",
                        dIdx < week.length - 1 ? "border-r" : "",
                        // A table cell's focus (SPEC § 13.1): the accent outline inset, so the neighbours are untouched.
                        selectable
                          ? "cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                          : "",
                        !cell.inMonth ? "bg-subtle/30" : cell.isToday ? "bg-subtle" : cell.isWeekend ? "bg-subtle/40" : "",
                      ].join(" ")}
                    >
                      <div className="relative z-10 flex items-center justify-between px-1.5 pt-1">
                        <span
                          className={[
                            "inline-flex items-center justify-center rounded-pill text-hint",
                            // A picked range's ends are a 24 circle (the designers' profile fixes A1, 2026-11-19).
                            !cell.isToday && isRangeEnd(cell.iso, band) ? "-my-0.5 size-6" : "h-5 min-w-5 px-1",
                            cell.isToday
                              ? "bg-accent font-semibold text-on-accent"
                              : isRangeEnd(cell.iso, band)
                                ? "bg-accent-muted font-semibold text-accent-text"
                                : cell.inMonth
                                ? "text-primary"
                                : "text-disabled",
                          ].join(" ")}
                        >
                          {cell.dayNumber}
                        </span>
                        {holiday ? (
                          <span
                            title={holidayTitle}
                            className="h-1.5 w-1.5 rounded-pill bg-status-declined-fill"
                            aria-label={holiday.name}
                          />
                        ) : null}
                      </div>

                      {renderDay ? (
                        <div className="relative z-10 px-1.5 pb-1 pt-0.5">{renderDay(weekInfo[dIdx])}</div>
                      ) : null}
                    </div>
                  );
                })}

                {/* The picked range as one soft band per week row, laid over the day borders (design fixes of
                    2026-11-04, fix 2) — one shape for a run, not a box per day. It grows with the drag, unanimated. */}
                {weekBand ? (
                  <span
                    aria-hidden="true"
                    data-band-start={weekBand.start}
                    data-band-len={weekBand.len}
                    // While the pointer is still choosing, the band is a Mist preview; it takes the accent once the
                    // range is picked (the designers' answer 1.5).
                    className={`pointer-events-none absolute bottom-1 top-1 rounded-popover ${selRange ? "bg-mist" : "bg-accent-subtle"}`}
                    style={{
                      left: `calc(${weekBand.start} * 100% / 7 + 4px)`,
                      width: `calc(${weekBand.len} * 100% / 7 - 8px)`,
                    }}
                  />
                ) : null}

                {/* Continuous time-off bars for this week, laid over the day cells. An equal gap is
                    left on every OUTER edge — top/bottom (drawn from the cell's top border, not from
                    the day number, which sits above via z-10) and the sides of the terminal days
                    (a true start/end gets a side margin; a run continuing across a week edge stays
                    flush so it reads as one line). Multiple overlapping runs split the height. */}
                {/* Hidden from a screen reader in the grid: each day cell already names the leave it holds. */}
                <div
                  aria-hidden={selectable || undefined}
                  className={`pointer-events-none absolute inset-x-0 bottom-1.5 top-1.5 auto-rows-fr gap-y-1 ${gridClass}`}
                >
                  {segments.map((seg) => (
                    <div
                      key={`${seg.id}-${wIdx}`}
                      title={seg.label}
                      style={{
                        gridColumn: `${seg.startCol + 1} / ${seg.endCol + 2}`,
                        gridRow: seg.lane + 1,
                        ...timeOffStyle(seg.tone, seg.color),
                      }}
                      className={[
                        "flex items-center truncate border-[1.5px] px-1.5 text-hint font-medium",
                        seg.continuesLeft ? "rounded-none border-l-0" : "ml-1.5 rounded-l-control",
                        seg.continuesRight ? "rounded-none border-r-0" : "mr-1.5 rounded-r-control",
                      ].join(" ")}
                    >
                      {seg.continuesLeft ? "" : seg.label}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {footer ? <div className="flex-none pt-3">{footer(dayInfo.flat())}</div> : null}

      {/* Legend */}
      {!compact && (
        <div className="flex flex-none flex-wrap items-center gap-4 pt-4 text-hint text-tertiary">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-pill bg-status-declined-fill" />
            {t("userCalendar.legend.holiday")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-tag border-[1.5px]" style={timeOffStyle("approved")} />
            {t("userCalendar.legend.approved")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-tag border-[1.5px]" style={timeOffStyle("pending")} />
            {t("userCalendar.legend.pending")}
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            <Icon icon={Calendar03Icon} size="sm" />
            {t("userCalendar.legend.counts", { holidays: holidays.length, entries: timeOff.length })}
          </span>
        </div>
      )}
    </div>
  );
};
