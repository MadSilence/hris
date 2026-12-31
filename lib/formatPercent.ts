import { displayLocale } from "@/lib/date";

/** A whole percentage as the page's language writes it: "42%", "42 %". `value` is out of 100. */
export const formatPercent = (value: number, locale: string | undefined = displayLocale()): string =>
  new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(value / 100);
