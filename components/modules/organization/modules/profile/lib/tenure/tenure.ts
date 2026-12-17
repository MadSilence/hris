import type { useTranslations } from "next-intl";
import { isoToDate } from "@/lib/date";

type OrgTranslator = ReturnType<typeof useTranslations<"organization">>;

/** Whole calendar months from `from` to `to`; a month not yet complete does not count. */
const wholeMonths = (from: Date, to: Date): number => {
  let months = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();
  if (to.getDate() < from.getDate()) months -= 1;
  return months;
};

const localDate = (iso: string): Date => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};

/**
 * A span in years and months — "3y 5m", "2y", "7m" — the one format the header's "With us" and a date's bracket share.
 * Null under a month and before the start: there is nothing to count yet.
 */
export function durationOf(
  t: OrgTranslator,
  from: string | null | undefined,
  now: Date = new Date(),
  until?: string | null,
): string | null {
  if (!from) return null;
  const end = until ? isoToDate(until.slice(0, 10)) : now;
  const start = localDate(from);
  if (start > end) return null;
  const months = wholeMonths(start, end);
  if (months < 1) return null;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return t("profile.duration.months", { months: rest });
  if (rest === 0) return t("profile.duration.years", { years });
  return t("profile.duration.yearsMonths", { years, months: rest });
}

/**
 * Time with the company, as the header says it: "Joined today", "4 days", "3 weeks", then `durationOf`. Nothing before
 * the first day. **Never rounded up**: somebody hired today has been here no days, not "1 week". Counted to today, or
 * to the last day of someone who has left: a leaver's time with us stopped there.
 */
export function tenureOf(
  t: OrgTranslator,
  hireDate: string | null | undefined,
  now: Date = new Date(),
  lastDay?: string | null,
): string | null {
  if (!hireDate) return null;
  const today = lastDay ? isoToDate(lastDay.slice(0, 10)) : now;
  const start = localDate(hireDate);
  if (start > today) return null;
  if (wholeMonths(start, today) < 1) {
    // Calendar days, so a change of clocks does not make a day 23 hours short of one.
    const startDay = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const days = Math.round((todayDay - startDay) / (24 * 3600 * 1000));
    if (days === 0) return t("profile.tenure.today");
    if (days < 7) return t("profile.tenure.days", { count: days });
    return t("profile.tenure.weeks", { count: Math.floor(days / 7) });
  }
  return durationOf(t, hireDate, today);
}
