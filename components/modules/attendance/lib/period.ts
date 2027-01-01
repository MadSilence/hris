import type { AttendancePayPeriod } from "@/models/attendance";

/** Times of day are `HH:mm` and durations minutes — plain strings and numbers, so no timezone can move a day. */

/** A pay period as the log and the report are asked for it: hours are expected up to today only while it is running. */
export const payWindowOf = ({ from, to, today }: Pick<AttendancePayPeriod, "from" | "to" | "today">) => ({
  from,
  to,
  expectedUntil: today >= from && today <= to ? today : null,
});

/** `"09:30"` → `570`. Anything that is not `HH:mm` within a day is `null`. */
export const minutesOfDay = (value: string): number | null => {
  const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
};

/**
 * Minutes between two times of one day. `null` when either end is missing or the span does not run forwards —
 * a span that ends before it starts is a typo, not a night shift (the backend refuses it too).
 */
export const spanMinutes = (from: string, to: string): number | null => {
  const start = minutesOfDay(from);
  const end = minutesOfDay(to);
  if (start === null || end === null || end <= start) return null;
  return end - start;
};

/**
 * A duration typed as `H:MM` (`7:30`) or as hours (`7.5`, `7,5`), in minutes — or `null` when it is
 * neither. The schedule editor and the company norm take durations this way.
 */
export const parseDuration = (raw: string): number | null => {
  const text = raw.trim();
  if (text === "") return null;
  const hm = /^(\d{1,2}):([0-5]\d)$/.exec(text);
  if (hm) return Number(hm[1]) * 60 + Number(hm[2]);
  const decimal = text.replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(decimal)) return null;
  return Math.round(Number(decimal) * 60);
};
