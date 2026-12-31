import { displayLocale } from "@/lib/date";

/**
 * A label or a company's own name as a word inside a sentence: "Home address" is "home address". "NDA", "IBAN" and
 * "T-shirt size" stay as they are, and so does everything after the first letter: it may be somebody's name. German
 * writes its nouns with a capital anywhere.
 */
export const inSentence = (label: string, locale: string | undefined = displayLocale()): string => {
  const text = label.trim();
  if (locale?.toLowerCase().split("-")[0] === "de") return text;
  // "A week before": the one word of a single letter that is an article, not a name.
  return /^(\p{Lu}\p{Ll}|A\s)/u.test(text) ? text.charAt(0).toLocaleLowerCase(locale) + text.slice(1) : text;
};
