import { useCallback, useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";

import { useOptionalCompanyData } from "@/components/providers/CompanyDataProvider/companyDataContext";
import { type PersonalFormat, useOptionalPersonalFormat } from "@/components/providers/UserSettingsProvider/personalFormatContext";
import { languageOf } from "@/i18n/locales";

const formatters = new Map<string, Intl.DateTimeFormat>();

/** One formatter per language and shape: building one costs about seventy times more than using it, and a grid writes thousands of dates. */
const dateTimeFormat = (locale: string | string[] | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const key = JSON.stringify([locale, options]);
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, formatter);
  }
  return formatter;
};

/**
 * `Date` ↔ `yyyy-MM-dd`, in **local** time on purpose: `new Date("2026-01-01")` parses as UTC and `toISOString()`
 * converts to UTC, shifting the date west of Greenwich. So dates are built and split by components.
 */
export const pad = (n: number) => String(n).padStart(2, "0");

/** `Date` → `yyyy-MM-dd`, from local components, with no shift through UTC. */
export const dateToISO = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** `yyyy-MM-dd` → local midnight. */
export const isoToDate = (iso: string): Date => new Date(`${iso}T00:00:00`);

const DAY_MS = 86_400_000;
const utcDay = (iso: string): number => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);

/** The `yyyy-MM-dd` `days` after another (before it, when negative). */
export const addDays = (iso: string, days: number): string => new Date(utcDay(iso) + days * DAY_MS).toISOString().slice(0, 10);

/** The day after a `yyyy-MM-dd`. */
export const nextDay = (iso: string): string => addDays(iso, 1);

/** Every day of a span, its ends included; no end, or one before the start, is the one day. */
export const daysOfSpan = (from: string, to?: string | null): string[] => {
  const count = to && to > from ? daysBetween(from, to) : 0;
  return Number.isNaN(count) ? [from] : Array.from({ length: count + 1 }, (_, i) => (i === 0 ? from : addDays(from, i)));
};

/** The first day of the week a `yyyy-MM-dd` is in; `weekStartsOn` as `Date.getDay()` counts. */
export const startOfWeekISO = (iso: string, weekStartsOn: number): string =>
  addDays(iso, -((isoToDate(iso).getDay() - weekStartsOn + 7) % 7));

/** The month's weeks (the month as in `Date`, zero-based): each a row of seven, a day of another month `null`. */
export const weeksOfMonth = (year: number, month: number, weekStartsOn: number): (Date | null)[][] => {
  const lead = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
};

/** Whole days from one `yyyy-MM-dd` to another. */
export const daysBetween = (from: string, to: string): number => Math.round((utcDay(to) - utcDay(from)) / DAY_MS);

/** Whole calendar months from `from` to `to`; a month not yet complete does not count. */
export const wholeMonths = (from: Date, to: Date): number =>
  (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth() - (to.getDate() < from.getDate() ? 1 : 0);

/** A `Date` a number of days away from another, by the calendar. */
export const shiftDate = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Minutes from midnight as a clock's text: 540 → `09:00`; past a day's end it stays at `23:59`. */
export const clockOfMinutes = (minutes: number): string => {
  const m = Math.min(Math.max(minutes, 0), 23 * 60 + 59);
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
};

const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HAS_ZONE = /(?:[zZ]|[+-]\d{2}:?\d{2})$/;

/**
 * Whether a text, an address's say, names a real day: the 45th of the 13th month has the shape of a date, and
 * 30 February would become 2 March.
 */
export const isCalendarDay = (value: string): boolean => CALENDAR_DATE.test(value) && dateToISO(isoToDate(value)) === value;

/**
 * A moment from the API as a `Date`. The backend's `LocalDateTime` is a UTC wall-clock written with no zone, which
 * `new Date` would read as local time — hours early east of Greenwich and, near midnight, on the day before.
 */
export const parseMoment = (value: string | Date): Date => {
  if (value instanceof Date) return value;
  const text = value.trim();
  if (CALENDAR_DATE.test(text)) return isoToDate(text);
  return new Date(HAS_ZONE.test(text) || !text.includes("T") ? text : `${text}Z`);
};

/** The zone when the browser knows it: a stored one that has left the tz database must not break the page. */
export const knownZone = (zone: string | null | undefined): string | undefined => {
  if (!zone) return undefined;
  try {
    dateTimeFormat("en-GB", { timeZone: zone });
    return zone;
  } catch {
    return undefined;
  }
};

/** The calendar day of a moment in a zone, `yyyy-MM-dd`; the browser's day without one it knows. */
export const dayIn = (at: Date, zone: string | null | undefined): string => {
  const timeZone = knownZone(zone);
  if (!timeZone) return dateToISO(at);
  const { day, month, year } = numericParts(at, timeZone);
  return `${year}-${month}-${day}`;
};

/** The zone moments are read in: the reader's own, else the company's. Undefined is the browser's, until either is known. */
const readerZone = (): string | undefined => knownZone(preferences.timeZone) ?? knownZone(preferences.companyTimeZone);

/** The reader's `yyyy-MM-dd` of a moment from the API; a bare calendar date comes back as it was. */
export const momentDay = (value: string): string => {
  const text = value.trim();
  if (CALENDAR_DATE.test(text)) return text;
  const date = parseMoment(text);
  return Number.isNaN(date.getTime()) ? text.slice(0, 10) : dayIn(date, readerZone());
};

/** Rows by the month of the reader's clock (`yyyy-MM`), in the order they come; "" for a row with no moment. */
export const byMonth = <T>(rows: T[], momentOf: (row: T) => string | null | undefined): { month: string; rows: T[] }[] => {
  const groups: { month: string; rows: T[] }[] = [];
  for (const row of rows) {
    const at = momentOf(row);
    const month = at ? momentDay(at).slice(0, 7) : "";
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.rows.push(row);
    else groups.push({ month, rows: [row] });
  }
  return groups;
};

const clockIn = (at: Date, zone: string | undefined): string =>
  dateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...(zone ? { timeZone: zone } : {}) }).format(at);

/** A moment as the reader would type it: their day and `HH:mm`. */
export const typedMoment = (at: Date): { date: string; time: string } => ({ date: dayIn(at, readerZone()), time: clockIn(at, readerZone()) });

/** The moment the reader's clock shows this day and `HH:mm` — the inverse of {@link typedMoment}. */
export const momentTyped = (date: string, time: string): Date => {
  const wanted = Date.parse(`${date}T${time}:00Z`);
  const drift = (at: number) => {
    const shown = typedMoment(new Date(at));
    return wanted - Date.parse(`${shown.date}T${shown.time}:00Z`);
  };
  // Twice: the first guess may stand on the other side of a clock change.
  const near = wanted + drift(wanted);
  return new Date(near + drift(near));
};

/** `yyyy-MM-dd` from separate numbers (the month as in `Date`, zero-based). */
export const partsToISO = (year: number, monthIndex: number, day: number): string =>
  `${year}-${pad(monthIndex + 1)}-${pad(day)}`;

/**
 * A short English month is always three letters: `en-GB` writes September "Sept", and
 * every short month on a screen reads "Sep". Every formatter that can write a short month passes through here —
 * those in this file and the few components that call `Intl` themselves. "September" is left alone.
 */
export const threeLetterMonths = (text: string): string => text.replace(/\bSept\b/g, "Sep");

/**
 * How dates are written on this page, and in whose zone. The order is the company's, by country (US month first) —
 * not the browser's locale; the backend's twin is `DateStyle.java`. **Only ever set in the browser**: on the server
 * this module is shared by every request and would leak one company's settings into another's page.
 */
export type CompanyDateStyle = "US" | "EUROPEAN";

/** A numeric date as the reader chose it: in words after all, with slashes, or year first. Empty is the company's. */
type NumericShape = "" | "WORDS" | "SLASH" | "ISO";
type Clock = "" | "H12" | "H24";

/**
 * The style every formatter takes: the company's order alone, or that order with what the reader chose for
 * themselves. One value, so a caller hands it on without knowing what is inside.
 */
export type DateStyle = CompanyDateStyle | `${CompanyDateStyle}:${NumericShape}:${Clock}`;

/** A company with no country on record writes the European order — `DateStyle.DEFAULT` on the backend. */
export const DEFAULT_DATE_STYLE: CompanyDateStyle = "EUROPEAN";

/** The style the company read answers, or the default for a missing or unknown one. */
export const dateStyleOf = (raw: string | null | undefined): CompanyDateStyle =>
  raw === "US" ? "US" : DEFAULT_DATE_STYLE;

/** The company's order with the reader's own date format and clock laid over it. */
export const readerDateStyle = (company: CompanyDateStyle, personal?: PersonalFormat | null): DateStyle => {
  const format = personal?.dateFormat ?? null;
  const clock: Clock = personal?.timeFormat ?? "";
  if (!format && !clock) return company;
  const order: CompanyDateStyle = format === "MDY" ? "US" : format ? "EUROPEAN" : company;
  const numeric: NumericShape = format === "WORDS" ? "WORDS" : format === "ISO" ? "ISO" : format ? "SLASH" : "";
  return `${order}:${numeric}:${clock}`;
};

const styleParts = (style: DateStyle): { order: CompanyDateStyle; numeric: NumericShape; clock: Clock } => {
  const [order, numeric = "", clock = ""] = style.split(":");
  return { order: dateStyleOf(order), numeric: numeric as NumericShape, clock: clock as Clock };
};

const digitsChosen = (shape: NumericShape): boolean => shape === "SLASH" || shape === "ISO";

type DisplayPreferences = {
  /** IANA zone, or null to use the browser's. */
  timeZone: string | null;
  /** The company's zone: which day is today for a reader with no zone of their own. */
  companyTimeZone: string | null;
  /** The company's order with the reader's own choices, set by `UserSettingsProvider`. */
  dateStyle: DateStyle;
  /**
   * The application's language, set by `LocaleBridge`; null until then (the browser's own locale). It decides a
   * date's words, never its order.
   */
  language: string | null;
};

const DEFAULT_PREFERENCES: DisplayPreferences = { timeZone: null, companyTimeZone: null, dateStyle: DEFAULT_DATE_STYLE, language: null };

let preferences: DisplayPreferences = DEFAULT_PREFERENCES;

/** Applied by `UserSettingsProvider` once the person's settings and the company arrive. */
export const setDisplayPreferences = (next: Partial<DisplayPreferences>): void => {
  if (typeof window === "undefined") return;
  preferences = { ...DEFAULT_PREFERENCES, ...preferences, ...next };
};

/** For tests, and for signing out. */
export const resetDisplayPreferences = (): void => {
  preferences = DEFAULT_PREFERENCES;
};

/**
 * Today, `yyyy-MM-dd`, by the reader's clock: their own zone, else the company's. The browser's only while neither is
 * known, or the screens would turn the page at different midnights. Where the server judges by the company's day
 * (leave, going out sick), use `useCompanyToday`.
 */
export const isoToday = (now: Date = new Date()): string => {
  return dayIn(now, readerZone());
};

/** The same day as a local date, for the calendar maths that takes one. */
export const localToday = (): Date => isoToDate(isoToday());

/**
 * The application's language: what `LocaleBridge` set, or — before it has run — the page's own `<html lang>`,
 * which the server wrote before any script. Hydration does not render the tree in document order, so a
 * component can format a date before the bridge has; reading the attribute makes the order irrelevant.
 */
const appLanguage = (explicit?: string): string | null => {
  if (explicit) return explicit.toLowerCase().split("-")[0];
  if (preferences.language) return preferences.language;
  if (typeof document === "undefined") return null;
  const lang = document.documentElement.lang?.toLowerCase().split("-")[0];
  return lang || null;
};

/**
 * The locale numbers and names are written in once the application has a language: the browser's own when it
 * speaks the same language, otherwise the application's. Null before the language is known. **Never a date's
 * order** — that is the company's ({@link monthFirst}).
 */
const systemLocale = (explicit?: string): string | undefined => {
  const language = appLanguage(explicit);
  if (!language) return undefined;
  const browser = typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language];
  return browser.find((tag) => tag?.toLowerCase().split("-")[0] === language) ?? language;
};

/**
 * The locale for numbers, money and names outside this file; no component names its own. Pass `language` during
 * render (`useDisplayLocale()`) — the server has no `LocaleBridge` or `<html lang>`.
 */
export const displayLocale = (language?: string): string | undefined => systemLocale(language);

/** Month before day: the US order, on an English page. Every other combination is day first. */
const monthFirst = (style: DateStyle | undefined, language?: string): boolean => {
  const lang = appLanguage(language) ?? "en";
  return styleParts(style ?? preferences.dateStyle).order === "US" && lang === "en";
};

/** Whether dates read month first for this style on this page — for a component that lays days out itself. */
export const isMonthFirst = (style: DateStyle | undefined, language?: string): boolean => monthFirst(style, language);

/**
 * The locale a date's words are written in: English's regional twin for the company's order (`en-US` writes
 * "Nov 18, 2026", `en-GB` "18 Nov 2026"), or the language itself, whose own order is day first.
 */
const wordsLocale = (style: DateStyle | undefined, explicit?: string): string => {
  const language = appLanguage(explicit) ?? "en";
  if (language !== "en") return language;
  return monthFirst(style, "en") ? "en-US" : "en-GB";
};

export type DisplayDateOptions = {
  hideYear?: boolean;
  locale?: string;
  /**
   * `numeric` (18.11.2026 / 11/18/2026) in dense tables and profile rows; `medium` (18 Nov 2026 / Nov 18, 2026)
   * where a date is read rather than scanned; `long` (18 November 2026 / November 18, 2026) in a sentence.
   */
  style?: "numeric" | "medium" | "long";
  language?: string;
  /** The company's order; the hooks pass it, everybody else gets what `UserSettingsProvider` set. */
  dateStyle?: DateStyle;
};

export type DateFormatter = (value: string | Date | null | undefined, options?: DisplayDateOptions) => string;

/**
 * A date as a person reads it — the one place a display format is chosen. A calendar date is never moved by a zone;
 * only a moment is, and a moment is a string from the API: a `Date` is the day its own components name. Pass `language` during render ({@link useDateFormatter}, or `languageOf(await getLocale())` on
 * the server); without it the language comes from `LocaleBridge`, right only for browser code outside React.
 */
export const formatDisplayDate: DateFormatter = (value, options) => {
  if (value == null || value === "") return "";

  // A bare `yyyy-MM-dd` is a calendar date, not an instant: parsing it through `new Date` reads it
  // as midnight UTC and shows the previous day to anyone west of Greenwich.
  const isMoment = typeof value === "string" && !CALENDAR_DATE.test(value.trim());
  const date = parseMoment(value);

  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : "";

  const zone = isMoment ? readerZone() : undefined;
  const shape = styleParts(options?.dateStyle ?? preferences.dateStyle).numeric;
  // A reader who chose "16 Dec 2026" reads words where a table would write digits.
  const style = options?.style === "numeric" || !options?.style ? (shape === "WORDS" ? "medium" : "numeric") : options.style;

  // An explicit locale from the caller wins: the escape hatch for a screen that has a reason.
  if (options?.locale) {
    return threeLetterMonths(dateTimeFormat(options.locale, {
      day: "2-digit",
      month: style === "numeric" ? "2-digit" : style === "long" ? "long" : "short",
      ...(options?.hideYear ? {} : { year: "numeric" }),
      ...(zone ? { timeZone: zone } : {}),
    }).format(date));
  }

  // A reader who chose digits reads them wherever the whole date is written; a day without its year stays in words.
  if (style !== "numeric" && (options?.hideYear || !digitsChosen(shape))) {
    return threeLetterMonths(dateTimeFormat(wordsLocale(options?.dateStyle, options?.language), {
      day: "numeric",
      month: style === "long" ? "long" : "short",
      ...(options?.hideYear ? {} : { year: "numeric" }),
      ...(zone ? { timeZone: zone } : {}),
    }).format(date));
  }

  const { day, month, year } = numericParts(date, zone);
  if (shape === "ISO") return options?.hideYear ? `${month}-${day}` : `${year}-${month}-${day}`;
  if (monthFirst(options?.dateStyle, options?.language)) {
    return options?.hideYear ? `${month}/${day}` : `${month}/${day}/${year}`;
  }
  const mark = shape === "SLASH" ? "/" : ".";
  return options?.hideYear ? `${day}${mark}${month}` : `${day}${mark}${month}${mark}${year}`;
};

/**
 * A span of calendar dates in one display style: a single day reads as one date, a longer span as both ends.
 * `format` is a bound formatter ({@link useDateFormatter}) during render.
 */
export const formatDisplayRange = (
  start: string | null | undefined,
  end: string | null | undefined,
  options?: DisplayDateOptions,
  format: DateFormatter = formatDisplayDate,
): string =>
  !end || end === start ? format(start, options) : `${format(start, options)} – ${format(end, options)}`;

/** One bound formatter per language and order, so the hook hands back the same function on every render. */
const boundFormatters = new Map<string, DateFormatter>();

/**
 * {@link formatDisplayDate} bound to a language (and, from a hook, the company's order) — for a helper that is
 * handed one instead of a hook. Without `dateStyle` it follows what `UserSettingsProvider` set.
 */
export const dateFormatterFor = (language: string, dateStyle?: DateStyle): DateFormatter => {
  const key = `${language}|${dateStyle ?? ""}`;
  let bound = boundFormatters.get(key);
  if (!bound) {
    bound = (value, options) =>
      formatDisplayDate(value, {
        ...options,
        language: options?.language ?? language,
        dateStyle: options?.dateStyle ?? dateStyle,
      });
    boundFormatters.set(key, bound);
  }
  return bound;
};

/**
 * The reader's date style: the company's order as the app-shell company read says it, with the person's own format
 * and clock over it. The default outside the signed-in app (a public signing page has no company context) and until
 * the company arrives.
 */
export const useDateStyle = (): DateStyle => {
  const company = dateStyleOf(useOptionalCompanyData()?.company?.dateStyle);
  const personal = useOptionalPersonalFormat();
  return useMemo(() => readerDateStyle(company, personal), [company, personal]);
};

/** Weekday keys in `Date.getDay()` order; the labels are the `calendar` catalogue's `weekdays.*`. */
export const WEEKDAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
/** Month keys in `Date.getMonth()` order; the labels are the `calendar` catalogue's `months.*`. */
export const MONTH_KEYS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
] as const;

/** The days of the week as the server names them, in `Date.getDay()` order. */
export const WEEKDAYS: readonly string[] = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

/**
 * The company's working week, shared by both calendars and matching the backend's day counting — never a hardcoded
 * Saturday/Sunday.
 */
export const DEFAULT_WORKING_DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

/**
 * Builds the "is this a day off" test from a working-day list. An empty or missing list falls back to Monday–Friday:
 * the provider can be mid-flight, and a board shaded end to end would read as a bug.
 */
export const nonWorkingDayTest = (workingDays?: string[]) => {
  const working = new Set(workingDays?.length ? workingDays : DEFAULT_WORKING_DAYS);
  return (d: Date) => !working.has(WEEKDAYS[d.getDay()]);
};

export type WeekDayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** `MONDAY` → 1, as `Date.getDay()` counts; anything missing or unknown → Monday, `CompanySettings`' own default. */
export const weekStartsOnOf = (weekStartDay: string | null | undefined): WeekDayIndex => {
  const index = WEEKDAYS.indexOf((weekStartDay ?? "").toUpperCase());
  return (index < 0 ? 1 : index) as WeekDayIndex;
};

/**
 * The day the reader's week starts on, by name: their own choice, else the company's. Null until either arrives,
 * and outside the signed-in app.
 */
export const useWeekStartDay = (): string | null => {
  const company = useOptionalCompanyData()?.company?.weekStartDay ?? null;
  return useOptionalPersonalFormat()?.weekStart ?? company;
};

/**
 * The day the reader's week starts on, as `Date.getDay()` counts — for every calendar, picker and week view.
 * Monday until it arrives, and outside the signed-in app.
 */
export const useWeekStartsOn = (): WeekDayIndex => weekStartsOnOf(useWeekStartDay());

/**
 * {@link formatDisplayDate} in the page's language (from `next-intl`, so the server's HTML matches) and the company's
 * order. Stable for a language and an order, safe in a dependency list.
 */
export const useDateFormatter = (): DateFormatter => {
  const dateStyle = useDateStyle();
  return dateFormatterFor(languageOf(useLocale()), dateStyle);
};

/** The page's language as a code, for {@link displayLocale} and for helpers that take one. */
export const useDisplayLanguage = (): string => languageOf(useLocale());

/** {@link displayLocale} in the page's language — for `Intl.NumberFormat` and friends during render. */
export const useDisplayLocale = (): string | undefined => displayLocale(useDisplayLanguage());

/** Day, month and year as the reader's zone sees them — the pieces the numeric styles assemble. */
const numericParts = (date: Date, zone: string | undefined): { day: string; month: string; year: string } => {
  const formatted = dateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(zone ? { timeZone: zone } : {}),
  }).formatToParts(date);

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    formatted.find((p) => p.type === type)?.value ?? "";

  return { day: part("day"), month: part("month"), year: part("year") };
};

/**
 * The short style for panels and dialogs: no year for the current year, the year on both ends of a range crossing
 * one. A weekday takes a comma, in a span on both ends ("Fri, 20 Nov"). `hideYear` drops the year always.
 * `weekday` names the day only where no year is written: "Thu, 12 Nov" this year, "14 Dec 2025" in another — a
 * weekday beside a year is noise, and a day label means the same in every list.
 */
export type ShortDateOptions = {
  weekday?: boolean;
  hideYear?: boolean;
  language?: string;
  today?: Date;
  dateStyle?: DateStyle;
};

/** The day a value falls on, as a local date: a moment's by the reader's clock, a `Date`'s its own. */
const toCalendarDate = (value: string | Date): Date => {
  if (value instanceof Date) return value;
  const at = parseMoment(value);
  return Number.isNaN(at.getTime()) ? at : isoToDate(momentDay(value));
};

const monthName = (date: Date, locale: string, width: "short" | "long" = "short") =>
  threeLetterMonths(dateTimeFormat(locale, { month: width }).format(date).replace(/\.$/, ""));
const weekdayName = (date: Date, locale: string, width: "short" | "long" = "short") =>
  dateTimeFormat(locale, { weekday: width }).format(date).replace(/\.$/, "");

/** The pieces every short and long shape is assembled from, for one language and one order. */
const shapes = (options?: { language?: string; dateStyle?: DateStyle }) => {
  const mf = monthFirst(options?.dateStyle, options?.language);
  const locale = wordsLocale(options?.dateStyle, options?.language);
  return { mf, locale };
};

/** A whole date in the digits the reader chose for themselves, or null when they read words. */
const inDigits = (date: Date, options?: { language?: string; dateStyle?: DateStyle }): string | null => {
  const style = options?.dateStyle ?? preferences.dateStyle;
  if (!digitsChosen(styleParts(style).numeric)) return null;
  return formatDisplayDate(dateToISO(date), { style: "numeric", language: options?.language, dateStyle: style });
};

/** One date in the short style: "18 Nov", "Wed, 18 Nov", "Nov 18", "Wed, Nov 18", "18 Nov 2025". */
export const formatShortDate = (value: string | Date | null | undefined, options?: ShortDateOptions): string => {
  if (value == null || value === "") return "";
  const date = toCalendarDate(value);
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : "";
  const { mf, locale } = shapes(options);
  const thisYear = (options?.today ?? localToday()).getFullYear();
  const dm = mf ? `${monthName(date, locale)} ${date.getDate()}` : `${date.getDate()} ${monthName(date, locale)}`;
  const dropYear = options?.hideYear || date.getFullYear() === thisYear;
  const digits = dropYear ? null : inDigits(date, options);
  if (digits) return digits;
  const withYear = dropYear ? dm : mf ? `${dm}, ${date.getFullYear()}` : `${dm} ${date.getFullYear()}`;
  return options?.weekday && withYear === dm ? `${weekdayName(date, locale)}, ${withYear}` : withYear;
};

/**
 * A span of days in the short style. One day reads as one date; a span inside a month shares it ("25–27 Nov",
 * "Nov 25–27"); a span across months or years writes both ends ("30 Nov – 2 Dec", "Dec 28, 2026 – Jan 3, 2027").
 * With weekdays every end carries its own ("Wed, 25 – Fri, 27 Nov"); with `longMonths`, "25–27 November".
 */
export const formatShortRange = (
  start: string | Date | null | undefined,
  end: string | Date | null | undefined,
  options?: ShortDateOptions & { longMonths?: boolean },
): string => {
  if (start == null || start === "") return "";
  if (end == null || end === "") return formatShortDate(start, options);
  const a = toCalendarDate(start);
  const b = toCalendarDate(end);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return formatShortDate(start, options);
  if (dateToISO(a) === dateToISO(b)) return formatShortDate(a, options);

  const { mf, locale } = shapes(options);
  const width = options?.longMonths ? "long" : "short";
  const thisYear = (options?.today ?? localToday()).getFullYear();
  const crossesYear = a.getFullYear() !== b.getFullYear();
  const yearless = options?.hideYear || (!crossesYear && a.getFullYear() === thisYear);
  const weekday = Boolean(options?.weekday) && yearless;
  const from = yearless ? null : inDigits(a, options);
  if (from) return `${from} – ${inDigits(b, options)}`;
  const wd = (d: Date) => (weekday ? `${weekdayName(d, locale)}, ` : "");

  if (crossesYear || a.getMonth() !== b.getMonth()) {
    // Both ends in full; a span crossing a year names the year on both, one away from this year at its end.
    const yearOn = (d: Date, isEnd: boolean) =>
      !options?.hideYear && (crossesYear || (isEnd && a.getFullYear() !== thisYear)) ? d.getFullYear() : null;
    const one = (d: Date, isEnd: boolean) => {
      const y = yearOn(d, isEnd);
      const dm = mf ? `${monthName(d, locale, width)} ${d.getDate()}` : `${d.getDate()} ${monthName(d, locale, width)}`;
      return `${wd(d)}${y == null ? dm : mf ? `${dm}, ${y}` : `${dm} ${y}`}`;
    };
    return `${one(a, false)} – ${one(b, true)}`;
  }

  const month = monthName(a, locale, width);
  const year = options?.hideYear || a.getFullYear() === thisYear ? null : a.getFullYear();
  if (weekday) {
    // Each end its weekday: "Wed, 25 – Fri, 27 Nov", "Wed, Nov 25 – Fri, Nov 27".
    const left = mf ? `${wd(a)}${month} ${a.getDate()}` : `${wd(a)}${a.getDate()}`;
    const right = mf ? `${wd(b)}${month} ${b.getDate()}` : `${wd(b)}${b.getDate()} ${month}`;
    return `${left} – ${right}${year == null ? "" : mf ? `, ${year}` : ` ${year}`}`;
  }
  const days = `${a.getDate()}–${b.getDate()}`;
  const dm = mf ? `${month} ${days}` : `${days} ${month}`;
  return year == null ? dm : mf ? `${dm}, ${year}` : `${dm} ${year}`;
};

/** A month of a year: "Mar 2018". */
export const formatMonthYear = (iso: string, language: string): string =>
  threeLetterMonths(new Intl.DateTimeFormat(displayLocale(language), { month: "short", year: "numeric" }).format(isoToDate(iso)));

/** The heading over a `yyyy-MM` month: "March 2026". Many languages write a month in lower case; a heading does not. */
export const useMonthHeading = () => {
  const locale = useDisplayLocale();
  return useCallback((month: string): string => {
    const text = dateTimeFormat(locale, { month: "long", year: "numeric" }).format(isoToDate(`${month}-01`));
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  }, [locale]);
};

/** The name of the month a `yyyy-MM-dd` is in, with no year: "August". */
export const useMonthName = () => {
  const locale = useDisplayLocale();
  return useCallback((iso: string): string => dateTimeFormat(locale, { month: "long" }).format(isoToDate(iso)), [locale]);
};

/**
 * One date in the long style, the year always unless `hideYear`: "18 November 2026", "November 18, 2026"; with its
 * weekday "Wednesday, 18 November" / "Wednesday, November 18" (a heading, where the year goes without saying).
 */
export const formatLongDate = (
  value: string | Date | null | undefined,
  options?: { weekday?: boolean; hideYear?: boolean; language?: string; dateStyle?: DateStyle },
): string => {
  if (value == null || value === "") return "";
  const date = toCalendarDate(value);
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : "";
  const { mf, locale } = shapes(options);
  const digits = options?.hideYear ? null : inDigits(date, options);
  if (digits) return options?.weekday ? `${weekdayName(date, locale, "long")}, ${digits}` : digits;
  const dm = mf ? `${monthName(date, locale, "long")} ${date.getDate()}` : `${date.getDate()} ${monthName(date, locale, "long")}`;
  const withYear = options?.hideYear ? dm : mf ? `${dm}, ${date.getFullYear()}` : `${dm} ${date.getFullYear()}`;
  if (!options?.weekday) {
    // A language's own genitive month form is Intl's to know, not a concatenation's.
    if ((appLanguage(options?.language) ?? "en") !== "en") {
      return dateTimeFormat(locale, { day: "numeric", month: "long", ...(options?.hideYear ? {} : { year: "numeric" }) }).format(date);
    }
    return withYear;
  }
  if ((appLanguage(options?.language) ?? "en") !== "en") {
    return dateTimeFormat(locale, {
      weekday: "long", day: "numeric", month: "long", ...(options?.hideYear ? {} : { year: "numeric" }),
    }).format(date);
  }
  return `${weekdayName(date, locale, "long")}, ${withYear}`;
};

/** Midnight of the day `value` falls on, in the browser's zone. */
const dayStart = (value: Date): Date => new Date(value.getFullYear(), value.getMonth(), value.getDate());

/** Whole days from `from` to `to`, counted on the calendar (a DST change does not make a day 23 hours short of one). */
const calendarDaysBetween = (from: Date, to: Date): number =>
  Math.round((dayStart(to).getTime() - dayStart(from).getTime()) / 86_400_000);

/** Whole calendar days from `today` to `value`: 0 on the day itself, negative once it has passed. */
export const daysUntil = (value: string | Date, today: Date = localToday()): number =>
  calendarDaysBetween(today, toCalendarDate(value));

/**
 * A day as a widget names it: **its weekday alone while it falls in
 * this week** — the company's week, from `weekStartsOn` — "Thu", or "Thu 12" with `withDay`; **today** reads
 * `todayLabel` ("Today" / "today", from the caller's catalogue) when one is passed; any other day is the short date
 * without its weekday ("8 Jan", and with `hideYear` never a year). Past days of this week read the same ("Mon").
 */
export type DayThisWeekOptions = Omit<ShortDateOptions, "weekday"> & {
  weekStartsOn?: WeekDayIndex;
  todayLabel?: string;
  withDay?: boolean;
};

export const formatDayThisWeek = (value: string | Date | null | undefined, options?: DayThisWeekOptions): string => {
  if (value == null || value === "") return "";
  const date = toCalendarDate(value);
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : "";
  const today = dayStart(options?.today ?? localToday());
  if (options?.todayLabel && calendarDaysBetween(today, date) === 0) return options.todayLabel;
  const weekStartsOn = options?.weekStartsOn ?? 1;
  const weekStart = isoToDate(startOfWeekISO(dateToISO(today), weekStartsOn));
  const offset = calendarDaysBetween(weekStart, date);
  if (offset >= 0 && offset < 7) {
    const { locale } = shapes(options);
    const weekday = weekdayName(date, locale);
    return options?.withDay ? `${weekday} ${date.getDate()}` : weekday;
  }
  return formatShortDate(date, { ...options, weekday: false });
};

/** The words {@link formatAgo} needs, from the caller's catalogue (`common.relative`). */
export type AgoLabels = {
  minutes: (count: number) => string;
  hours: (count: number) => string;
  yesterday: string;
};

/**
 * A moment as a widget's corner says it: "5m ago" under an hour,
 * "15h ago" under a day, "Yesterday" for the calendar day before, the weekday ("Mon") inside the last week, and the
 * short date past that.
 */
export const formatAgo = (
  value: string | Date | null | undefined,
  labels: AgoLabels,
  options?: { now?: Date; language?: string; dateStyle?: DateStyle },
): string => {
  if (value == null || value === "") return "";
  const at = parseMoment(value);
  if (Number.isNaN(at.getTime())) return "";
  const now = options?.now ?? new Date();
  const minutes = Math.floor((now.getTime() - at.getTime()) / 60_000);
  if (minutes < 60) return labels.minutes(Math.max(minutes, 1));
  if (minutes < 60 * 24) return labels.hours(Math.floor(minutes / 60));
  const day = dayIn(at, readerZone());
  const days = daysBetween(day, dayIn(now, readerZone()));
  if (days <= 1) return labels.yesterday;
  if (days < 7) return weekdayName(isoToDate(day), shapes(options).locale);
  return formatShortDate(day, { language: options?.language, dateStyle: options?.dateStyle, today: now });
};

/**
 * A time of day on the company's clock: 12-hour for a US company on an English page, else 24-hour (backend twin:
 * `DateStyle.time`). Without `timeZone`, the reader's zone.
 */
export type TimeOptions = { language?: string; dateStyle?: DateStyle; timeZone?: string | null; withZone?: boolean };

/** Whether the clock is the 12-hour one: the reader's own choice, else the US order on an English page. */
export const twelveHourClock = (options?: { language?: string; dateStyle?: DateStyle }): boolean => {
  const { clock } = styleParts(options?.dateStyle ?? preferences.dateStyle);
  return clock ? clock === "H12" : monthFirst(options?.dateStyle, options?.language);
};

export const formatTime = (value: string | Date | null | undefined, options?: TimeOptions): string => {
  if (value == null || value === "") return "";
  const date = parseMoment(value);
  if (Number.isNaN(date.getTime())) return "";
  return clockText(date, knownZone(options?.timeZone) ?? readerZone(), options);
};

const clockText = (date: Date, zone: string | undefined, options?: TimeOptions): string => {
  const twelve = twelveHourClock(options);
  return dateTimeFormat(wordsLocale(options?.dateStyle, options?.language), {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: twelve ? "h12" : "h23",
    ...(zone ? { timeZone: zone } : {}),
    ...(options?.withZone ? { timeZoneName: "short" as const } : {}),
  }).format(date);
};

/**
 * A wall-clock time with no date and no zone — `HH:mm` as the API spells it (an attendance span's From and To) — on
 * the company's clock: "09:00" reads "9:00", or "9:00 AM" for a US company. Anything else comes back as it was.
 */
export const formatTimeOfDay = (value: string | null | undefined, options?: Omit<TimeOptions, "timeZone" | "withZone">): string => {
  if (value == null || value === "") return "";
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value.trim());
  if (!match) return value;
  return clockText(new Date(2000, 0, 1, Number(match[1]), Number(match[2])), undefined, options);
};

/** {@link formatTime} and {@link formatTimeOfDay} in the page's language and the company's clock — for render. */
export const useTimeFormatter = () => {
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  return useMemo(() => {
    const format = (value: string | Date | null | undefined, options?: Omit<TimeOptions, "language" | "dateStyle">) =>
      formatTime(value, { ...options, language, dateStyle });
    return Object.assign(format, {
      ofDay: (value: string | null | undefined) => formatTimeOfDay(value, { language, dateStyle }),
    });
  }, [language, dateStyle]);
};

/**
 * The short and long styles in the page's language and the company's order — for render. `day` is
 * {@link formatDayThisWeek} with the company's week and the catalogue's "Today" (`lowercase` for "back today");
 * `ago` is {@link formatAgo} with the catalogue's words.
 */
export const useShortDates = () => {
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const weekStartsOn = useWeekStartsOn();
  const t = useTranslations("common");
  return useMemo(
    () => ({
      date: (value: string | Date | null | undefined, options?: Omit<ShortDateOptions, "language" | "dateStyle">) =>
        formatShortDate(value, { ...options, language, dateStyle }),
      range: (
        start: string | Date | null | undefined,
        end: string | Date | null | undefined,
        options?: Omit<ShortDateOptions, "language" | "dateStyle">,
      ) => formatShortRange(start, end, { ...options, language, dateStyle }),
      long: (value: string | Date | null | undefined, options?: { weekday?: boolean; hideYear?: boolean }) =>
        formatLongDate(value, { ...options, language, dateStyle }),
      day: (
        value: string | Date | null | undefined,
        options?: { lowercase?: boolean; withDay?: boolean; hideYear?: boolean; today?: Date },
      ) =>
        formatDayThisWeek(value, {
          ...options,
          language,
          dateStyle,
          weekStartsOn,
          todayLabel: options?.lowercase ? t("values.todayLower") : t("values.today"),
        }),
      ago: (value: string | Date | null | undefined, options?: { now?: Date }) =>
        formatAgo(
          value,
          {
            minutes: (count) => t("relative.minutesAgo", { count }),
            hours: (count) => t("relative.hoursAgo", { count }),
            yesterday: t("relative.yesterday"),
          },
          { ...options, language, dateStyle },
        ),
    }),
    [language, dateStyle, weekStartsOn, t],
  );
};

/**
 * A date a person typed into the date field ("typing stays"), or null when it is not one. Read the way
 * the field writes it — the company's order, the page's words: "14 Mar 2031", "Mar 14, 2031", "14 March 2031",
 * "14.03.2031", "3/14/2031" for a US company and "14/03/2031" for everybody else, and the API's own `2031-03-14`. A
 * missing year is this year's. A day that does not exist ("31.02.2031") is not a date.
 */
export const parseTypedDate = (
  text: string,
  options?: { language?: string; dateStyle?: DateStyle; today?: Date },
): Date | null => {
  const raw = text.trim().toLowerCase().replace(/,/g, " ").replace(/\s+/g, " ");
  if (!raw) return null;
  const thisYear = (options?.today ?? localToday()).getFullYear();
  const make = (y: number, m: number, d: number): Date | null => {
    const year = y < 100 ? 2000 + y : y;
    const date = new Date(year, m, d);
    return date.getFullYear() === year && date.getMonth() === m && date.getDate() === d ? date : null;
  };

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(raw);
  if (iso) return make(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));

  const numeric = /^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2}|\d{4}))?\.?$/.exec(raw);
  if (numeric) {
    const [a, b] = [Number(numeric[1]), Number(numeric[2])];
    const year = numeric[3] ? Number(numeric[3]) : thisYear;
    return monthFirst(options?.dateStyle, options?.language) ? make(year, a - 1, b) : make(year, b - 1, a);
  }

  // Words: a month's name in the page's language or in English, long or short, before or after the day.
  const locale = wordsLocale(options?.dateStyle, options?.language);
  const names: { name: string; month: number }[] = [];
  for (const loc of new Set([locale, "en-GB"])) {
    for (let m = 0; m < 12; m += 1) {
      const d = new Date(2000, m, 1);
      for (const width of ["long", "short"] as const) {
        names.push({ name: monthName(d, loc, width).toLowerCase(), month: m });
        // A language's genitive month form is the one a written date takes.
        const inDate = dateTimeFormat(loc, { day: "numeric", month: width })
          .formatToParts(d)
          .find((p) => p.type === "month")
          ?.value.replace(/\.$/, "")
          .toLowerCase();
        if (inDate) names.push({ name: inDate, month: m });
      }
    }
  }
  const words = raw.replace(/\./g, " ").replace(/\s+/g, " ").trim().split(" ");
  const monthAt = words.findIndex((w) => /\D/.test(w));
  if (monthAt < 0) return null;
  const word = words[monthAt];
  const found = names.find((n) => n.name === word) ?? (word.length >= 3 ? names.find((n) => n.name.startsWith(word)) : undefined);
  if (!found) return null;
  const numbers = words.filter((_, i) => i !== monthAt);
  if (numbers.length < 1 || numbers.length > 2 || numbers.some((n) => !/^\d+$/.test(n))) return null;
  const day = Number(numbers[0]);
  const year = numbers[1] ? Number(numbers[1]) : thisYear;
  return make(year, found.month, day);
};

/** {@link parseTypedDate} in the page's language and the company's order — for the date field. */
export const useDateParser = () => {
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  return useMemo(
    () => (text: string) => parseTypedDate(text, { language, dateStyle }),
    [language, dateStyle],
  );
};
