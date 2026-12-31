import { displayLocale } from "@/lib/date";

/**
 * "A, B and C", or "A, B or C", in the page's language. English is written without the comma before the last one,
 * whichever English the browser speaks.
 */
export const listInSentence = (
  items: string[],
  type: "conjunction" | "disjunction" = "conjunction",
  locale: string | undefined = displayLocale(),
): string => new Intl.ListFormat(!locale || locale.toLowerCase().startsWith("en") ? "en-GB" : locale, { type }).format(items);
