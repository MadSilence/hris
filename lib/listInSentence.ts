import { displayLocale } from "@/lib/date";

type Joined = "conjunction" | "disjunction";

const formatOf = (type: Joined, locale: string | undefined) =>
  new Intl.ListFormat(!locale || locale.toLowerCase().startsWith("en") ? "en-GB" : locale, { type });

/**
 * "A, B and C", or "A, B or C", in the page's language. English is written without the comma before the last one,
 * whichever English the browser speaks.
 */
export const listInSentence = (
  items: string[],
  type: Joined = "conjunction",
  locale: string | undefined = displayLocale(),
): string => formatOf(type, locale).format(items);

/** The same list in pieces, for a sentence whose items are drawn and not written. */
export const listInSentenceParts = (items: string[], type: Joined, locale: string | undefined) => formatOf(type, locale).formatToParts(items);
