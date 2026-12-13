import type { AttendanceLogDay } from "@/models/attendance";

/**
 * How a day of a period is drawn — the page's grid, the tab's strip and nothing else decide it. A square carries no
 * number; its kind is the whole message.
 */
export type DayKind =
  | "logged"
  | "over"
  | "missing"
  | "today"
  | "future"
  /** A past working day with no hours of a person whose hours are not tracked: nothing is owed. */
  | "quiet"
  /** Not a working day: the weekend, a public holiday. */
  | "off"
  /** Before the person joined or after they left. */
  | "outside";

export type DayCell = { kind: "day"; day: AttendanceLogDay; look: DayKind };

/**
 * Consecutive days of one leave, drawn as one outlined band. A holiday is not a band: it is a day off, grey like the
 * weekend, its name on hover.
 */
export type BandCell = {
  kind: "band";
  days: AttendanceLogDay[];
  /** The leave's type; null when the reader may not see a private leave's type. */
  name: string | null;
};

export type Cell = DayCell | BandCell;

/** A week of the period as the screens sum it: the cells, and the hours logged in them. */
export type WeekCells = { cells: Cell[]; loggedMinutes: number; normMinutes: number; hasMissing: boolean };

/** A day is part of a band when it is leave on a day the person would have worked, with nothing logged on it. */
const bandOf = (day: AttendanceLogDay): { name: string | null } | null => {
  if (!day.employed || day.holiday) return null;
  if (day.onLeave && day.loggedMinutes === 0 && (day.workingDay || day.normMinutes === 0)) {
    return { name: day.leaveName ?? null };
  }
  return null;
};

export const dayLook = (day: AttendanceLogDay, today: string): DayKind => {
  if (!day.employed) return "outside";
  if (day.loggedMinutes > 0) return day.overtimeMinutes > 0 ? "over" : "logged";
  if (day.missing) return "missing";
  if (day.date === today && day.workingDay) return "today";
  if (!day.workingDay) return "off";
  if (day.date > today) return "future";
  return "quiet";
};

/** A past working day with nothing logged offers its + whether or not hours are owed: logging is the same click. */
export const offersPlus = (look: DayKind): boolean => look === "missing" || look === "quiet";

const isMonday = (iso: string): boolean => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).getDay() === 1;
};

/**
 * The period's days as weeks of cells. A week starts on Monday (the period's first week may be short); a band never
 * crosses into the next week, so every week's sum sits under its own days.
 */
export const weeksOf = (days: AttendanceLogDay[], today: string): WeekCells[] => {
  const weeks: WeekCells[] = [];
  let week: WeekCells | null = null;
  for (const day of days) {
    if (!week || isMonday(day.date)) {
      week = { cells: [], loggedMinutes: 0, normMinutes: 0, hasMissing: false };
      weeks.push(week);
    }
    week.loggedMinutes += day.loggedMinutes;
    week.normMinutes += day.normMinutes;
    if (day.missing) week.hasMissing = true;

    const band = bandOf(day);
    const last = week.cells[week.cells.length - 1];
    if (band) {
      if (last && last.kind === "band" && last.name === band.name
        && consecutive(last.days[last.days.length - 1].date, day.date)) {
        last.days.push(day);
      } else {
        week.cells.push({ kind: "band", days: [day], name: band.name });
      }
    } else {
      week.cells.push({ kind: "day", day, look: dayLook(day, today) });
    }
  }
  return weeks;
};

const consecutive = (a: string, b: string): boolean => {
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  return (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) === 86_400_000;
};

/** The days a week's cells cover, in order. */
export const daysOfWeek = (week: WeekCells): AttendanceLogDay[] =>
  week.cells.flatMap((cell) => (cell.kind === "band" ? cell.days : [cell.day]));

const weekdayOf = (iso: string): number => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
};

/** Saturday or Sunday. */
export const isWeekend = (iso: string): boolean => {
  const weekday = weekdayOf(iso);
  return weekday === 0 || weekday === 6;
};

/**
 * The columns a week's total sits under: Monday to Friday of it, as far as the period holds them. Null for a week of
 * weekend days only — it has no total to write.
 */
export const workweekSpan = (week: WeekCells): { start: number; span: number } | null => {
  const days = daysOfWeek(week);
  const first = days.findIndex((d) => !isWeekend(d.date));
  if (first < 0) return null;
  let last = first;
  days.forEach((d, i) => {
    if (!isWeekend(d.date)) last = i;
  });
  return { start: first, span: last - first + 1 };
};

/**
 * A run of holiday days around the given one, with the names of the holidays in it (a date holds one name): what the
 * hover over a holiday says.
 */
export const holidayRun = (days: AttendanceLogDay[], date: string): { from: string; to: string; names: string[] } | null => {
  const at = days.findIndex((d) => d.date === date);
  if (at < 0 || !days[at].holiday) return null;
  let start = at;
  let end = at;
  while (start > 0 && days[start - 1].holiday && consecutive(days[start - 1].date, days[start].date)) start--;
  while (end < days.length - 1 && days[end + 1].holiday && consecutive(days[end].date, days[end + 1].date)) end++;
  const names: string[] = [];
  for (let i = start; i <= end; i++) {
    const name = days[i].holiday!;
    if (!names.includes(name)) names.push(name);
  }
  return { from: days[start].date, to: days[end].date, names };
};

/** How many days a cell spans. */
export const cellSpan = (cell: Cell): number => (cell.kind === "band" ? cell.days.length : 1);

/**
 * The working days of a dragged range a log writes to: the weekend, leave and holidays are skipped by themselves, and
 * days outside employment too.
 */
export const workingDaysIn = (days: AttendanceLogDay[], from: string, to: string): string[] => {
  const [start, end] = from <= to ? [from, to] : [to, from];
  return days
    .filter((d) => d.date >= start && d.date <= end && d.employed && d.workingDay && !d.onLeave && !d.holiday)
    .map((d) => d.date);
};

/**
 * The days with some entries taken out: a delete held for Undo is already gone for the reader, though the server
 * keeps it until its moment.
 */
export const withoutEntries = (days: AttendanceLogDay[], ids: ReadonlySet<string>): AttendanceLogDay[] => {
  if (ids.size === 0) return days;
  return days.map((day) => {
    const kept = day.entries.filter((e) => !ids.has(e.id));
    if (kept.length === day.entries.length) return day;
    const loggedMinutes = kept.reduce((n, e) => n + e.minutes, 0);
    return { ...day, entries: kept, loggedMinutes, overtimeMinutes: Math.max(0, loggedMinutes - day.normMinutes) };
  });
};

/** Fewer days than this are narrower than the words "Joined 23 Nov". */
const JOINED_MIN_DAYS = 3;

/**
 * Where "Joined {date}" sits in a row of someone whose first day falls inside the period: over the longest run of
 * weekdays before it, or over everything before it when no run is wide enough for the words. Counted in days from the
 * period's start; null when the person was already employed on its first day.
 */
export const joinedSpan = (
  days: AttendanceLogDay[],
): { joined: string; lead: number; start: number; span: number } | null => {
  const lead = days.findIndex((d) => d.employed);
  if (lead <= 0) return null;
  let best = { start: 0, span: 0 };
  let run = { start: 0, span: 0 };
  for (let i = 0; i < lead; i++) {
    if (isWeekend(days[i].date)) {
      run = { start: i + 1, span: 0 };
      continue;
    }
    run = { start: run.start, span: run.span + 1 };
    if (run.span > best.span) best = run;
  }
  const fits = best.span >= JOINED_MIN_DAYS;
  return { joined: days[lead].date, lead, start: fits ? best.start : 0, span: fits ? best.span : lead };
};
