"use client";

import { useMemo } from "react";
import { useDisplayLocale, useShortDates } from "@/lib/date";

const utc = (iso: string): Date => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

const capitalise = (text: string) => (text ? text[0].toLocaleUpperCase() + text.slice(1) : text);

/** The Tasks screens' dates, in the page's language and the company's order; another year adds the year. */
export const useTaskDates = () => {
  const dates = useShortDates();
  const locale = useDisplayLocale();
  return useMemo(() => {
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    const monthOnly = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
    const monthYear = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
    /** "Wed 25" — a column's header, the Move to menu, a toast about a near day. */
    const day = (iso: string) => {
      const d = utc(iso);
      return `${weekday.format(d).replace(/\.$/, "")} ${d.getUTCDate()}`;
    };
    return {
      /** "Tue, 24 Nov"; another year "Fri, 18 Dec 2025". */
      due: (iso: string) => dates.date(iso.slice(0, 10), { weekday: true }),
      /** "24 Nov"; another year "18 Dec 2025". */
      plain: (iso: string) => dates.date(iso.slice(0, 10)),
      day,
      /** "Mon 7 Dec" — a card on a process's board, its header line; another year adds the year. */
      card: (iso: string) => `${weekday.format(utc(iso)).replace(/\.$/, "")} ${dates.date(iso.slice(0, 10))}`,
      range: (start: string, end: string) => dates.range(start, end),
      /** "December", or "January 2027" when `month` (yyyy-MM) is not in `today`'s year. */
      month: (month: string, today: string) => {
        const d = utc(`${month}-01`);
        return capitalise((month.slice(0, 4) === today.slice(0, 4) ? monthOnly : monthYear).format(d));
      },
    };
  }, [dates, locale]);
};
