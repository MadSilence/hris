import { createTranslator } from "next-intl";

import { ApiError } from "@/components/clients/exceptions";
import { type AppLocale, DEFAULT_LOCALE, LOCALES } from "@/i18n/locales";
import { catalogueFor } from "@/i18n/catalogue";
import { displayLocale, formatDisplayDate } from "@/lib/date";
import enErrors from "@/messages/en/errors.json";

/**
 * What a person reads when something is refused, keyed by the backend's error code. The backend's `message` is
 * technical English for logs and is never rendered; the words live in `messages/<locale>/errors.json`, where `{0}`,
 * `{1}` … are the backend's `params`, in order. The catalogue lagging the backend is expected — see `messageForCode`.
 */
export const ERROR_MESSAGES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(enErrors).filter(([code]) => code !== "fallback"),
);

/**
 * Codes whose message still comes from the backend. Empty on purpose; kept as the escape hatch for a code whose
 * message carries data before anyone has written a user-facing version.
 */
export const SERVER_TEXT_CODES = new Set<string>([]);

/**
 * The language of error texts when the caller does not say. Set on the client by `LocaleBridge`; never on the server
 * (it would leak between requests) — a server action passes its locale explicitly.
 */
let clientLocale: AppLocale = DEFAULT_LOCALE;

export const setErrorLocale = (locale: AppLocale): void => {
  if (typeof window === "undefined") return;
  clientLocale = locale;
};

const translators = new Map<AppLocale, ReturnType<typeof translatorFor>>();

function translatorFor(locale: AppLocale) {
  return createTranslator({
    locale,
    messages: catalogueFor(locale),
    namespace: "errors",
    // A missing parameter is not an exception here: the text below is built by hand instead.
    onError: () => {},
  });
}

const errorsIn = (locale: AppLocale): Record<string, string> =>
  catalogueFor(locale).errors as unknown as Record<string, string>;

/** Shown when the code has no entry and the server sent nothing usable — in the reader's language. */
export const fallbackErrorMessage = (locale: AppLocale = clientLocale): string => errorsIn(locale).fallback;

/**
 * Whether a text is the generic sentence, in any language. The cards and inline errors print a reference
 * only for that one — a refused business rule has nothing to look up.
 */
export const isFallbackErrorMessage = (message: string | null | undefined): boolean =>
  !!message && LOCALES.some((locale) => errorsIn(locale).fallback === message);

/** Whether the catalogue has words of its own for this code. */
export const hasMessageForCode = (code?: string): code is string =>
  !!code && code !== "fallback" && Object.prototype.hasOwnProperty.call(enErrors, code);

/**
 * The user-facing text for a failure: the catalogue wins, then the server's words for parameterised codes, then the
 * generic sentence. The code is not appended — the UI shows it separately for support.
 */
export const messageForCode = (
  code?: string,
  serverMessage?: string,
  params?: string[],
  locale: AppLocale = clientLocale,
): string => {
  if (hasMessageForCode(code)) return format(locale, code, params);
  if (code && SERVER_TEXT_CODES.has(code) && serverMessage) return serverMessage;
  return fallbackErrorMessage(locale);
};

/**
 * Fills `{0}`, `{1}` … from the backend's values through ICU, so a translation may pluralise or reorder them. A
 * placeholder with no value is left visible rather than blanked: it reads as unfinished, which it is.
 */
const format = (locale: AppLocale, code: string, rawParams?: string[]): string => {
  const template = errorsIn(locale)[code];
  const params = rawParams?.map((value) => readable(locale, value));
  // The backend sends every parameter as a string, and an ICU plural needs a number. Only a plural's: a plain
  // `{0}` given a number would be formatted, and a year would read "2,026".
  const plurals = new Set([...template.matchAll(/\{(\d+),\s*plural/g)].map((match) => Number(match[1])));
  // A plural's number is read from what the backend sent, not from the localised text ("2,5" is no number).
  const values = Object.fromEntries((params ?? []).map((value, index) => {
    const raw = rawParams?.[index] ?? "";
    return [String(index), plurals.has(index) && /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : value];
  }));
  const wanted = [...template.matchAll(/\{(\d+)[,}]/g)].map((match) => Number(match[1]));
  if (wanted.every((index) => params?.[index] !== undefined)) {
    let translator = translators.get(locale);
    if (!translator) {
      translator = translatorFor(locale);
      translators.set(locale, translator);
    }
    return (translator as unknown as (key: string, values: Record<string, string | number>) => string)(code, values);
  }
  return template.replace(/\{(\d+)\}/g, (whole, index) => params?.[Number(index)] ?? whole);
};

/**
 * A value the backend sent as it stores it, written the way the reader reads it: a calendar date `2026-12-31` → "31 Dec 2026" in the company's order, a decimal
 * `30.00` → "30", `7.50` → "7,5" in Russian. Only those two shapes are touched: a whole number stays as sent, so a year
 * or a count is never grouped into "2,026", and anything else — a name, a code — is the backend's to word.
 */
const readable = (locale: AppLocale, value: string): string => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDisplayDate(value, { style: "medium", language: locale });
  const money = /^(-?\d+(?:\.\d+)?) ([A-Z]{3})$/.exec(value);
  if (money) return readableMoney(locale, Number(money[1]), money[2]) ?? value;
  if (/^-?\d+\.\d+$/.test(value)) {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping: false }).format(Number(value));
  }
  return value;
};

/** An amount with its currency code, `1234.00 EUR` → "€1,234"; cents only when there are some. */
const readableMoney = (locale: AppLocale, amount: number, currency: string): string | null => {
  const whole = Math.abs(amount - Math.round(amount)) < 0.005;
  try {
    return new Intl.NumberFormat(displayLocale(locale), {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    }).format(amount).replace("-", "−");
  } catch {
    return null;
  }
};

/**
 * The same from a caught error. An `ApiError`'s code decides; anything else was already resolved by `toActionError`,
 * and resolving again would replace the reason with the generic sentence. A plain `Error` has no reference to show.
 */
export const messageForError = (error: unknown): string => {
  if (error instanceof ApiError) return messageForCode(error.code, error.message, error.params);
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallbackErrorMessage();
};
