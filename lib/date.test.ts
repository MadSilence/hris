import { renderHook } from "@testing-library/react";

import {
  dateToISO,
  daysOfSpan,
  displayLocale,
  formatDisplayDate,
  formatDisplayRange,
  formatLongDate,
  formatAgo,
  formatDayThisWeek,
  formatShortDate,
  formatShortRange,
  formatTime,
  formatTimeOfDay,
  isoToDate,
  momentDay,
  momentTyped,
  typedMoment,
  parseMoment,
  parseTypedDate,
  readerDateStyle,
  isoToday,
  resetDisplayPreferences,
  setDisplayPreferences,
  startOfWeekISO,
  threeLetterMonths,
  useDateFormatter,
  weekStartsOnOf,
} from "@/lib/date";
import type { PersonalFormat } from "@/components/providers/UserSettingsProvider/personalFormatContext";
import { withTestLocale } from "@/test/nextIntl";

/**
 * The one place a date becomes text.
 *
 * Two rules are worth pinning above all: a calendar date is never moved by a zone, and the order is the
 * company's, by its country — nobody chooses it and the browser has no say.
 */
describe("formatDisplayDate", () => {
  afterEach(() => resetDisplayPreferences());

  it("writes the European order by default, whatever the browser does", () => {
    expect(formatDisplayDate("2026-03-12", { language: "en" })).toBe("12.03.2026");
    expect(formatDisplayDate("2026-03-12", { language: "en", style: "medium" })).toBe("12 Mar 2026");
    expect(formatDisplayDate("2026-03-12", { language: "en", style: "long" })).toBe("12 March 2026");
  });

  it("writes month first for a company in the US", () => {
    setDisplayPreferences({ dateStyle: "US" });

    expect(formatDisplayDate("2026-03-12", { language: "en" })).toBe("03/12/2026");
    expect(formatDisplayDate("2026-11-18", { language: "en", style: "medium" })).toBe("Nov 18, 2026");
    expect(formatDisplayDate("2026-11-18", { language: "en", style: "long" })).toBe("November 18, 2026");
  });

  it("takes the order the caller passes over the module's", () => {
    expect(formatDisplayDate("2026-11-18", { language: "en", style: "medium", dateStyle: "US" })).toBe("Nov 18, 2026");
  });

  it("is never month first in Polish, even for a US company", () => {
    setDisplayPreferences({ dateStyle: "US" });

    expect(formatDisplayDate("2026-03-12", { language: "pl" })).toBe("12.03.2026");
    expect(formatDisplayDate("2026-11-18", { language: "pl", style: "medium" })).toMatch(/^18 lis/);
  });

  it("never moves a calendar date by a zone", () => {
    // Midnight UTC read in Auckland is already the next day, and in Honolulu the previous one. A
    // hire date is the same day for everybody, so neither may happen here.
    setDisplayPreferences({ timeZone: "Pacific/Auckland" });
    expect(formatDisplayDate("2026-03-12", { language: "en" })).toBe("12.03.2026");

    setDisplayPreferences({ timeZone: "Pacific/Honolulu" });
    expect(formatDisplayDate("2026-03-12", { language: "en" })).toBe("12.03.2026");
  });

  it("reads an instant in the chosen zone", () => {
    // 23:30 UTC is already the thirteenth in Warsaw and still the twelfth in New York.
    const instant = "2026-03-12T23:30:00Z";

    setDisplayPreferences({ timeZone: "Europe/Warsaw" });
    expect(formatDisplayDate(instant, { language: "en" })).toBe("13.03.2026");

    setDisplayPreferences({ timeZone: "America/New_York" });
    expect(formatDisplayDate(instant, { language: "en" })).toBe("12.03.2026");
  });

  it("drops the year where the caller asks it to", () => {
    // Birthdays and anniversaries, where the attribute hides the year.
    expect(formatDisplayDate("2026-03-12", { hideYear: true, language: "en" })).toBe("12.03");
    expect(formatDisplayDate("2026-03-12", { hideYear: true, language: "en", dateStyle: "US" })).toBe("03/12");
  });

  it("leaves an explicit locale alone", () => {
    setDisplayPreferences({ dateStyle: "US" });

    // The escape hatch for a screen that has a reason. It must win, or it is not one.
    expect(formatDisplayDate("2026-03-12", { locale: "en-GB" })).toBe("12/03/2026");
  });

  it("answers nothing for nothing, and echoes what it cannot parse", () => {
    expect(formatDisplayDate(null)).toBe("");
    expect(formatDisplayDate("")).toBe("");
    expect(formatDisplayDate("not a date")).toBe("not a date");
  });

  it("round-trips a Date through the ISO helpers in local components", () => {
    // Never through toISOString(): that converts to UTC and loses a day west of Greenwich.
    expect(dateToISO(new Date(2026, 2, 12))).toBe("2026-03-12");
    expect(isoToDate("2026-03-12").getDate()).toBe(12);
  });
});

/**
 * The server's position: no `LocaleBridge` has run and no `<html lang>` says anything — on the server neither
 * exists, and the module variable is never set there because it is shared by every request. A date rendered
 * there learns its language only from the caller.
 */
describe("formatDisplayDate with an explicit language", () => {
  beforeEach(() => {
    resetDisplayPreferences();
    document.documentElement.lang = "";
  });

  it("writes a Polish month with nothing else to go on", () => {
    expect(formatDisplayDate("2026-11-12", { language: "pl", style: "medium" })).toMatch(/lis/);
  });

  it("writes a Polish month for any company — the order is the company's, the words the page's", () => {
    setDisplayPreferences({ dateStyle: "US" });

    expect(formatDisplayDate("2026-11-12", { language: "pl", style: "medium" })).toMatch(/lis/);
  });

  it("beats what the module was told", () => {
    setDisplayPreferences({ language: "en" });

    expect(formatDisplayDate("2026-11-12", { language: "pl", style: "medium" })).toMatch(/lis/);
  });

  it("hands numbers the same language", () => {
    expect(new Intl.NumberFormat(displayLocale("pl")).format(1234.5)).toBe(new Intl.NumberFormat("pl").format(1234.5));
  });
});

/**
 * The hook every component formats with during render: bound to the page's language from `next-intl`, which the
 * server knows per request — so the server's HTML and the browser's first frame say the same month.
 */
describe("useDateFormatter", () => {
  afterEach(() => resetDisplayPreferences());

  it("formats in the page's language, not the module's", () => {
    // The module variable says English; the page is Polish. The page wins.
    setDisplayPreferences({ language: "en" });
    const { result } = withTestLocale("pl", () => renderHook(() => useDateFormatter()));

    expect(result.current("2026-11-12", { style: "medium" })).toMatch(/lis/);
  });

  it("writes English by default, as every other test reads", () => {
    const { result } = renderHook(() => useDateFormatter());

    expect(result.current("2026-11-12", { style: "medium" })).toMatch(/Nov/);
  });

  it("hands back the same function on every render, so it is safe in a dependency list", () => {
    const { result, rerender } = renderHook(() => useDateFormatter());
    const first = result.current;
    rerender();

    expect(result.current).toBe(first);
  });

  it("still lets the caller name another language", () => {
    const { result } = renderHook(() => useDateFormatter());

    expect(result.current("2026-11-12", { style: "medium", language: "pl" })).toMatch(/lis/);
  });
});

describe("formatDisplayRange", () => {
  afterEach(() => resetDisplayPreferences());

  it("writes a single day once and a span as both ends", () => {
    setDisplayPreferences({ language: "en", dateStyle: "EUROPEAN" });

    expect(formatDisplayRange("2026-05-01", "2026-05-01", { style: "medium" })).toBe("1 May 2026");
    expect(formatDisplayRange("2026-05-01", null, { style: "medium" })).toBe("1 May 2026");
    expect(formatDisplayRange("2026-12-24", "2026-12-26", { style: "medium" })).toBe("24 Dec 2026 – 26 Dec 2026");
  });

  it("writes through the formatter it is handed", () => {
    expect(formatDisplayRange("2026-05-01", "2026-05-03", undefined, (iso) => `<${iso}>`)).toBe("<2026-05-01> – <2026-05-03>");
  });
});

describe("the short style", () => {
  const today = new Date(2026, 10, 5);
  const en = { today, language: "en" } as const;
  const us = { today, language: "en", dateStyle: "US" } as const;
  afterEach(() => resetDisplayPreferences());

  it("drops the year of the current year and keeps it otherwise", () => {
    expect(formatShortDate("2026-11-11", en)).toBe("11 Nov");
    expect(formatShortDate("2025-11-11", en)).toBe("11 Nov 2025");
    expect(formatShortDate("2026-11-11", us)).toBe("Nov 11");
    expect(formatShortDate("2025-11-11", us)).toBe("Nov 11, 2025");
  });

  it("puts a comma after the weekday of one date in both orders", () => {
    expect(formatShortDate("2026-11-18", { ...en, weekday: true })).toBe("Wed, 18 Nov");
    expect(formatShortDate("2026-11-18", { ...us, weekday: true })).toBe("Wed, Nov 18");
  });

  it("names the weekday only for a date of this year; another year gets its year instead", () => {
    expect(formatShortDate("2026-01-02", { ...en, weekday: true })).toBe("Fri, 2 Jan");
    expect(formatShortDate("2025-12-14", { ...en, weekday: true })).toBe("14 Dec 2025");
    expect(formatShortDate("2027-01-08", { ...en, weekday: true, hideYear: true })).toBe("Fri, 8 Jan");
    expect(formatShortRange("2025-11-25", "2025-11-27", { ...en, weekday: true })).toBe("25–27 Nov 2025");
    expect(formatShortRange("2026-12-28", "2027-01-03", { ...en, weekday: true })).toBe("28 Dec 2026 – 3 Jan 2027");
    expect(formatShortRange("2026-11-30", "2026-12-04", { ...en, weekday: true })).toBe("Mon, 30 Nov – Fri, 4 Dec");
  });

  it("drops any year with hideYear", () => {
    expect(formatShortDate("2027-01-08", { ...en, hideYear: true })).toBe("8 Jan");
    expect(formatShortDate("2027-01-08", { ...us, hideYear: true })).toBe("Jan 8");
    expect(formatShortRange("2027-02-16", "2027-02-20", { ...en, hideYear: true })).toBe("16–20 Feb");
    expect(formatShortRange("2026-12-28", "2027-01-03", { ...en, hideYear: true })).toBe("28 Dec – 3 Jan");
  });

  it("writes a span inside a month once, in the company's order", () => {
    expect(formatShortRange("2026-11-25", "2026-11-27", en)).toBe("25–27 Nov");
    expect(formatShortRange("2026-11-25", "2026-11-27", us)).toBe("Nov 25–27");
    expect(formatShortRange("2026-11-25", "2026-11-27", { ...en, weekday: true })).toBe("Wed, 25 – Fri, 27 Nov");
    expect(formatShortRange("2026-11-25", "2026-11-27", { ...us, weekday: true })).toBe("Wed, Nov 25 – Fri, Nov 27");
  });

  it("follows the module's order when the caller passes none", () => {
    setDisplayPreferences({ dateStyle: "US" });
    expect(formatShortRange("2026-11-25", "2026-11-27", en)).toBe("Nov 25–27");
  });

  it("writes both ends across months, and the year on both across years", () => {
    expect(formatShortRange("2026-11-30", "2026-12-02", en)).toBe("30 Nov – 2 Dec");
    expect(formatShortRange("2026-11-30", "2026-12-02", us)).toBe("Nov 30 – Dec 2");
    expect(formatShortRange("2026-12-28", "2027-01-03", en)).toBe("28 Dec 2026 – 3 Jan 2027");
    expect(formatShortRange("2026-12-28", "2027-01-03", us)).toBe("Dec 28, 2026 – Jan 3, 2027");
  });

  it("reads a single day as one date", () => {
    expect(formatShortRange("2026-11-11", "2026-11-11", en)).toBe("11 Nov");
  });

  it("is day first in Polish for a US company", () => {
    expect(formatShortDate("2026-11-18", { today, language: "pl", dateStyle: "US" })).toMatch(/^18 lis/);
  });

  it("writes September in three letters, never Sept", () => {
    expect(formatShortDate("2026-09-14", en)).toBe("14 Sep");
    expect(formatShortDate("2026-09-14", us)).toBe("Sep 14");
    expect(formatShortRange("2026-09-14", "2026-09-18", en)).toBe("14–18 Sep");
    expect(formatShortRange("2026-08-30", "2026-09-02", en)).toBe("30 Aug – 2 Sep");
    expect(formatDisplayDate("2026-09-14", { language: "en", style: "medium" })).toBe("14 Sep 2026");
    expect(formatDisplayDate("2026-09-14", { language: "en", style: "medium", dateStyle: "US" })).toBe("Sep 14, 2026");
    expect(formatDisplayDate("2026-09-14", { language: "en", style: "long" })).toBe("14 September 2026");
    expect(threeLetterMonths("14 Sept 2026")).toBe("14 Sep 2026");
    // Typing either spelling still reads as September.
    expect(parseTypedDate("14 Sept 2026", { language: "en" })).toEqual(new Date(2026, 8, 14));
    expect(parseTypedDate("14 Sep 2026", { language: "en" })).toEqual(new Date(2026, 8, 14));
  });
});

describe("the long style", () => {
  it("writes the full month, with the weekday where asked", () => {
    expect(formatLongDate("2026-11-18", { language: "en" })).toBe("18 November 2026");
    expect(formatLongDate("2026-11-18", { language: "en", dateStyle: "US" })).toBe("November 18, 2026");
    expect(formatLongDate("2026-11-18", { language: "en", weekday: true, hideYear: true })).toBe("Wednesday, 18 November");
    expect(formatLongDate("2026-11-18", { language: "en", weekday: true, hideYear: true, dateStyle: "US" }))
      .toBe("Wednesday, November 18");
  });
});

describe("a reader who chose digits", () => {
  const today = new Date(2026, 10, 5);
  const slash = { language: "en", dateStyle: readerDateStyle("US", { dateFormat: "DMY" } as PersonalFormat) } as const;
  const iso = { language: "en", dateStyle: readerDateStyle("EUROPEAN", { dateFormat: "ISO" } as PersonalFormat) } as const;

  it("reads them wherever the whole date is written", () => {
    expect(formatDisplayDate("2026-11-18", { ...slash, style: "medium" })).toBe("18/11/2026");
    expect(formatDisplayDate("2026-11-18", { ...iso, style: "long" })).toBe("2026-11-18");
    expect(formatShortDate("2025-11-18", { ...iso, today })).toBe("2025-11-18");
    expect(formatShortRange("2025-11-25", "2025-11-27", { ...slash, today })).toBe("25/11/2025 – 27/11/2025");
    expect(formatShortRange("2026-12-28", "2027-01-03", { ...iso, today })).toBe("2026-12-28 – 2027-01-03");
    expect(formatLongDate("2026-11-18", { ...slash, weekday: true })).toBe("Wednesday, 18/11/2026");
  });

  it("keeps words where the year is left out", () => {
    expect(formatShortDate("2026-11-18", { ...iso, today })).toBe("18 Nov");
    expect(formatShortRange("2026-11-25", "2026-11-27", { ...slash, today })).toBe("25–27 Nov");
    expect(formatDisplayDate("2026-11-18", { ...iso, style: "medium", hideYear: true })).toBe("18 Nov");
    expect(formatLongDate("2026-11-18", { ...slash, hideYear: true })).toBe("18 November");
  });

  it("types back what the field writes", () => {
    expect(parseTypedDate("18/11/2026", slash)).toEqual(new Date(2026, 10, 18));
  });
});

describe("the week start", () => {
  it("counts the company's first day as Date.getDay() does, Monday when unknown", () => {
    expect(weekStartsOnOf("SUNDAY")).toBe(0);
    expect(weekStartsOnOf("MONDAY")).toBe(1);
    expect(weekStartsOnOf("saturday")).toBe(6);
    expect(weekStartsOnOf(undefined)).toBe(1);
    expect(weekStartsOnOf("SOMEDAY")).toBe(1);
  });
});

describe("the company's clock", () => {
  const morning = new Date(Date.UTC(2026, 10, 18, 9, 5));
  const evening = new Date(Date.UTC(2026, 10, 18, 21, 5));

  it("writes 12-hour times for a company in the US and 24-hour ones for everybody else", () => {
    expect(formatTime(morning, { language: "en", dateStyle: "US", timeZone: "UTC" })).toBe("9:05 AM");
    expect(formatTime(evening, { language: "en", dateStyle: "US", timeZone: "UTC" })).toBe("9:05 PM");
    expect(formatTime(morning, { language: "en", dateStyle: "EUROPEAN", timeZone: "UTC" })).toBe("9:05");
    expect(formatTime(evening, { language: "en", dateStyle: "EUROPEAN", timeZone: "UTC" })).toBe("21:05");
  });

  it("keeps the 24-hour clock on a Polish page, as it keeps the day first", () => {
    expect(formatTime(evening, { language: "pl", dateStyle: "US", timeZone: "UTC" })).toBe("21:05");
  });

  it("reads a wall-clock time of day the same way", () => {
    expect(formatTimeOfDay("17:30", { language: "en", dateStyle: "US" })).toBe("5:30 PM");
    expect(formatTimeOfDay("09:00", { language: "en", dateStyle: "EUROPEAN" })).toBe("9:00");
    expect(formatTimeOfDay("later", { language: "en", dateStyle: "US" })).toBe("later");
    expect(formatTimeOfDay(null)).toBe("");
  });
});

describe("a day inside this week", () => {
  // Thursday 19 November 2026; the week starts on Monday 16.
  const today = new Date(2026, 10, 19);
  const en = { today, language: "en", weekStartsOn: 1 } as const;

  it("names a day of this week by its weekday alone, past or coming", () => {
    expect(formatDayThisWeek("2026-11-20", en)).toBe("Fri");
    expect(formatDayThisWeek("2026-11-16", en)).toBe("Mon");
    expect(formatDayThisWeek("2026-11-22", en)).toBe("Sun");
    expect(formatDayThisWeek("2026-11-21", { ...en, withDay: true })).toBe("Sat 21");
  });

  it("says today in the caller's word", () => {
    expect(formatDayThisWeek("2026-11-19", { ...en, todayLabel: "today" })).toBe("today");
    expect(formatDayThisWeek("2026-11-19", en)).toBe("Thu");
  });

  it("writes the short date outside the week, without a year where asked", () => {
    expect(formatDayThisWeek("2026-11-23", en)).toBe("23 Nov");
    expect(formatDayThisWeek("2027-01-04", { ...en, hideYear: true })).toBe("4 Jan");
  });

  it("follows the company's first day of the week", () => {
    // A Sunday-first week: Sunday 22 is already the next week.
    expect(formatDayThisWeek("2026-11-22", { ...en, weekStartsOn: 0 })).toBe("22 Nov");
    expect(formatDayThisWeek("2026-11-15", { ...en, weekStartsOn: 0 })).toBe("Sun");
  });
});

describe("relative time", () => {
  const now = new Date("2026-11-19T12:00:00Z");
  const labels = { minutes: (n: number) => `${n}m ago`, hours: (n: number) => `${n}h ago`, yesterday: "Yesterday" };

  it("counts minutes and hours, never rounding up", () => {
    expect(formatAgo("2026-11-19T11:59:40Z", labels, { now })).toBe("1m ago");
    expect(formatAgo("2026-11-19T10:01:00Z", labels, { now })).toBe("1h ago");
    expect(formatAgo("2026-11-18T21:00:00Z", labels, { now })).toBe("15h ago");
  });

  it("reads a timestamp without a zone as UTC", () => {
    expect(formatAgo("2026-11-19T10:00:00", labels, { now })).toBe("2h ago");
  });

  it("says Yesterday, then the weekday, then the date", () => {
    const at = (iso: string) => formatAgo(new Date(iso), labels, { now, language: "en" });
    expect(at("2026-11-18T06:00:00")).toBe("Yesterday");
    expect(at("2026-11-16T12:00:00")).toBe("Mon");
    expect(at("2026-11-02T12:00:00")).toBe("2 Nov");
  });
});

/** The date field takes a typed date in the company's order. */
describe("parseTypedDate", () => {
  const iso = (d: Date | null) => (d ? dateToISO(d) : null);
  const today = new Date(2026, 10, 23);

  it("reads the field's own words, in either order", () => {
    expect(iso(parseTypedDate("14 Mar 2031", { language: "en" }))).toBe("2031-03-14");
    expect(iso(parseTypedDate("Mar 14, 2031", { language: "en", dateStyle: "US" }))).toBe("2031-03-14");
    expect(iso(parseTypedDate("14 March 2031", { language: "en" }))).toBe("2031-03-14");
    expect(iso(parseTypedDate("14 marca 2031", { language: "pl" }))).toBe("2031-03-14");
  });

  it("reads numbers in the company's order", () => {
    expect(iso(parseTypedDate("3/4/2031", { language: "en", dateStyle: "US" }))).toBe("2031-03-04");
    expect(iso(parseTypedDate("3/4/2031", { language: "en", dateStyle: "EUROPEAN" }))).toBe("2031-04-03");
    expect(iso(parseTypedDate("14.03.2031", { language: "en" }))).toBe("2031-03-14");
    expect(iso(parseTypedDate("2031-03-14"))).toBe("2031-03-14");
  });

  it("takes this year when none is typed, and refuses a day that does not exist", () => {
    expect(iso(parseTypedDate("14 Mar", { language: "en", today }))).toBe("2026-03-14");
    expect(parseTypedDate("31.02.2031", { language: "en" })).toBeNull();
    expect(parseTypedDate("soon", { language: "en" })).toBeNull();
  });
});

describe("a moment from the API", () => {
  it("reads a zoneless timestamp as UTC, not as local time", () => {
    expect(parseMoment("2026-12-11T23:43:55.09").toISOString()).toBe("2026-12-11T23:43:55.090Z");
  });

  it("keeps a zone that is written", () => {
    expect(parseMoment("2026-12-11T23:43:55+02:00").toISOString()).toBe("2026-12-11T21:43:55.000Z");
  });

  it("leaves a calendar date on its own day", () => {
    expect(dateToISO(parseMoment("2026-12-11"))).toBe("2026-12-11");
    expect(momentDay("2026-12-11")).toBe("2026-12-11");
  });

  it("names the reader's day of a moment", () => {
    const at = new Date(Date.UTC(2026, 11, 11, 23, 43));
    expect(momentDay("2026-12-11T23:43:00")).toBe(dateToISO(at));
  });
});

describe("whose clock a moment is read by", () => {
  afterEach(() => resetDisplayPreferences());
  // Already the 27th in Kiritimati (UTC+14), still the 26th in New York.
  const moment = "2026-12-26T23:30:00Z";

  it("is the company's for a reader with no zone of their own, in every style", () => {
    setDisplayPreferences({ timeZone: null, companyTimeZone: "Pacific/Kiritimati" });
    expect(momentDay(moment)).toBe("2026-12-27");
    expect(formatDisplayDate(moment, { language: "en" })).toBe("27.12.2026");
    expect(formatShortDate(moment, { language: "en", hideYear: true })).toBe("27 Dec");
    expect(formatLongDate(moment, { language: "en" })).toBe("27 December 2026");
    expect(formatTime(moment, { language: "en" })).toBe("13:30");
    expect(formatTimeOfDay("09:00", { language: "en" })).toMatch(/^0?9:00$/);
  });

  it("is the reader's own where they chose one", () => {
    setDisplayPreferences({ timeZone: "America/New_York", companyTimeZone: "Pacific/Kiritimati" });
    expect(momentDay(moment)).toBe("2026-12-26");
    expect(formatShortDate(moment, { language: "en", hideYear: true })).toBe("26 Dec");
    expect(formatTime(moment, { language: "en" })).toBe("18:30");
  });

  it("reads what is typed on the same clock, a clock change included", () => {
    setDisplayPreferences({ timeZone: "America/New_York" });
    expect(momentTyped("2026-12-27", "09:00").toISOString()).toBe("2026-12-27T14:00:00.000Z");
    expect(momentTyped("2026-03-08", "09:00").toISOString()).toBe("2026-03-08T13:00:00.000Z");
    expect(typedMoment(new Date("2026-12-27T14:00:00Z"))).toEqual({ date: "2026-12-27", time: "09:00" });
  });
});

describe("isoToday", () => {
  afterEach(() => resetDisplayPreferences());
  const now = new Date("2026-12-26T23:30:00Z");

  it("turns the page at the reader's midnight, or the company's when they have no zone", () => {
    setDisplayPreferences({ timeZone: null, companyTimeZone: "Pacific/Kiritimati" });
    expect(isoToday(now)).toBe("2026-12-27");
    setDisplayPreferences({ timeZone: "America/New_York" });
    expect(isoToday(now)).toBe("2026-12-26");
  });

  it("falls back to the browser's day for a zone nobody knows", () => {
    setDisplayPreferences({ timeZone: "Nowhere/Land" });
    expect(isoToday(now)).toMatch(/^2026-12-2[67]$/);
  });
});

describe("daysOfSpan", () => {
  it("counts both ends, over a month's end", () => {
    expect(daysOfSpan("2026-02-27", "2026-03-01")).toEqual(["2026-02-27", "2026-02-28", "2026-03-01"]);
  });

  it("is the one day without an end, or with one before the start", () => {
    expect(daysOfSpan("2026-02-27")).toEqual(["2026-02-27"]);
    expect(daysOfSpan("2026-02-27", null)).toEqual(["2026-02-27"]);
    expect(daysOfSpan("2026-02-27", "2026-02-20")).toEqual(["2026-02-27"]);
  });
});

describe("startOfWeekISO", () => {
  it("goes back to the company's first day, which may be the day itself", () => {
    // A Sunday.
    expect(startOfWeekISO("2026-11-15", 1)).toBe("2026-11-09");
    expect(startOfWeekISO("2026-11-15", 0)).toBe("2026-11-15");
    expect(startOfWeekISO("2026-11-15", 6)).toBe("2026-11-14");
  });
});
