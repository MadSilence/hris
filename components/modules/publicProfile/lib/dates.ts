import type { Birthday } from "@/models/publicProfile";

const DAY = 86_400_000;

const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** 29 February is kept on 28 February in an ordinary year, as on Home. */
const birthdayIn = (year: number, { month, day }: Birthday): Date => {
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 ? date : new Date(year, month, 0);
};

/** The next birthday on or after today, and the whole days until it — 0 on the day. */
export function nextBirthday(birthday: Birthday, today: Date = new Date()): { date: Date; days: number } {
  const start = midnight(today);
  let date = birthdayIn(start.getFullYear(), birthday);
  if (date < start) date = birthdayIn(start.getFullYear() + 1, birthday);
  return { date, days: Math.round((midnight(date).getTime() - start.getTime()) / DAY) };
}

const localDate = (iso: string): Date => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** A span in whole years and months — "3 years 5 months"; a month not complete does not count. Null before it starts. */
export function spanOf(from: string | null | undefined, until: Date): { years: number; months: number } | null {
  if (!from) return null;
  const start = localDate(from);
  if (start > until) return null;
  let months = (until.getFullYear() - start.getFullYear()) * 12 + until.getMonth() - start.getMonth();
  if (until.getDate() < start.getDate()) months -= 1;
  months = Math.max(0, months);
  return { years: Math.floor(months / 12), months: months % 12 };
}

/** The end of a span given as a date, or today. */
export const untilOf = (iso: string | null | undefined, today: Date = new Date()): Date => (iso ? localDate(iso) : today);
