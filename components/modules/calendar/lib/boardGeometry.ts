import { addDays, toISO } from "@/components/modules/calendar/lib/dateRange";
import { isoToDate, startOfWeekISO } from "@/lib/date";

/**
 * The company calendar's geometry — the pure half, so it can be tested without a board. A month is fixed-width days,
 * never squeezed; a week fills the board with seven.
 */

export type BoardScale = "month" | "week";

/** The people column. */
export const NAME_COL = 232;
/** A day at month scale — never narrower. */
export const MONTH_DAY_W = 38;
/** A week day never goes under this, whatever the window. */
export const MIN_WEEK_DAY_W = 100;
/** A person row, a group band, the months row, the day row at each scale. */
export const ROW_H = 52;
export const BAND_H = 32;
export const MONTHS_ROW_H = 30;
export const DAY_ROW_H: Record<BoardScale, number> = { month: 46, week: 64 };
/** A leave pill's height, and the gap between two pills that overlap on one row. */
export const PILL_H = 28;
export const LANE_GAP = 4;

/** How many days are loaded on either side of the anchor at first, and how many each extension adds. */
const LOAD_BEFORE = 42;
const LOAD_AFTER = 126;
export const EXTEND_BY: Record<BoardScale, number> = { month: 63, week: 28 };
/** The most days the board holds: past it the far end is let go. Under what the server reads at once. */
export const MAX_RANGE_DAYS = 730;

/** A day's width: fixed at month scale, a seventh of the free width at week scale. */
export const dayWidthFor = (scale: BoardScale, boardWidth: number): number =>
  scale === "month" ? MONTH_DAY_W : Math.max(MIN_WEEK_DAY_W, Math.floor((boardWidth - NAME_COL) / 7));

/** Whole days from `a` to `b`, local dates, safe over a daylight-saving change. */
export const daysBetween = (a: Date, b: Date): number =>
  Math.round(
    (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) /
      86_400_000,
  );

/** `YYYY-MM-DD` → its index from `start`, local dates. */
export const indexOfISO = (start: Date, iso: string): number => daysBetween(start, new Date(`${iso}T00:00:00`));

/** The run of days the board holds: from `start`, `length` days. */
export type BoardRange = { start: Date; length: number };

/** How many days a month board shows before today when it lands (today is the 4th day shown). */
export const DAYS_BEFORE_TODAY = 3;

/**
 * Where the board lands — its first day on screen. A month: three days before `anchor`, so today is the 4th day shown
 * with the days just gone beside it. A week: the first day of the company's week that holds `anchor`, as
 * seven days fill the board.
 */
export const landingDay = (anchor: Date, weekStartsOn: number, scale: BoardScale = "month"): Date =>
  scale === "week" ? isoToDate(startOfWeekISO(toISO(anchor), weekStartsOn)) : addDays(anchor, -DAYS_BEFORE_TODAY);

/** The days loaded when the board opens on `anchor`. */
export const initialRange = (anchor: Date, weekStartsOn: number): BoardRange => ({
  start: addDays(landingDay(anchor, weekStartsOn), -LOAD_BEFORE),
  length: LOAD_BEFORE + LOAD_AFTER,
});

/** The range with `n` more days at the end, or (`back`) at the start, never over {@link MAX_RANGE_DAYS}. */
export const extendRange = (range: BoardRange, direction: "forward" | "back", n: number): BoardRange => {
  const length = Math.min(range.length + n, MAX_RANGE_DAYS);
  const letGo = range.length + n - length;
  return { start: addDays(range.start, direction === "forward" ? letGo : -n), length };
};

/** The range's last day, and both ends as ISO dates — the window the marks and leave are asked for. */
export const rangeEnd = (range: BoardRange): Date => addDays(range.start, range.length - 1);
export const rangeISO = (range: BoardRange): { from: string; to: string } => ({
  from: toISO(range.start),
  to: toISO(rangeEnd(range)),
});

/** The days of the range, as dates. */
export const rangeDays = (range: BoardRange): Date[] =>
  Array.from({ length: range.length }, (_, i) => addDays(range.start, i));

/**
 * Whether the reader is close enough to an end to load more: within one board's width of it. `back` wins only when
 * the reader is actually near the start, so a short board does not grow both ways at once.
 */
export const extensionNeeded = (scrollLeft: number, viewport: number, total: number): "forward" | "back" | null => {
  if (viewport <= 0) return null;
  if (scrollLeft < viewport * 0.5) return "back";
  if (scrollLeft + viewport > total - viewport) return "forward";
  return null;
};

/** A row's height for its lanes of pills: never under 52, so most rows never move. */
export const rowHeightFor = (lanes: number): number =>
  Math.max(ROW_H, lanes * PILL_H + Math.max(0, lanes - 1) * LANE_GAP + 16);

/** A pill's top in its row: the lanes centred together. */
export const pillTop = (rowHeight: number, lanes: number, lane: number): number => {
  const block = lanes * PILL_H + Math.max(0, lanes - 1) * LANE_GAP;
  return Math.round((rowHeight - block) / 2) + lane * (PILL_H + LANE_GAP);
};
