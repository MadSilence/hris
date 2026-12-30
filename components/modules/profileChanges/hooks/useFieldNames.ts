"use client";

import { useTranslations } from "next-intl";
import { useDisplayLocale } from "@/lib/date";

/** "Home address" inside a sentence is "home address"; "IBAN" and "T-shirt size" keep their capital. */
const midSentence = (label: string) => (/^.\p{Ll}/u.test(label) ? label.charAt(0).toLocaleLowerCase() + label.slice(1) : label);

/** Labels that are already a plural: "Certificates are", not "Certificates is". */
const PLURAL: ReadonlySet<string> = new Set([
  "CERTIFICATES", "EMERGENCY_CONTACTS", "DIETARY_NEEDS", "HOBBIES", "SKILLS", "LANGUAGES", "LINKS", "YEARS_OF_EXPERIENCE",
]);

export type NamedField = { label: string; systemKey?: string | null; sectionKey?: string | null; section?: string | null };

/** Fields named in a sentence, the bank details as one thing whichever part of them it is. */
export const useFieldNames = () => {
  const t = useTranslations("profileChanges");
  const locale = useDisplayLocale();
  // English lists are written without the comma before "and", whichever English the browser speaks.
  const listLocale = !locale || locale.toLowerCase().startsWith("en") ? "en-GB" : locale;
  const names = (fields: NamedField[]) => [...new Set(fields.map((f) => (f.sectionKey === "BANK_DETAILS" ? f.section || f.label : f.label)))];
  const list = (fields: NamedField[]) =>
    new Intl.ListFormat(listLocale, { type: "conjunction" }).format(names(fields).map((name, at) => (at === 0 ? name : midSentence(name))));

  return {
    midSentence,
    list,
    /** After a save that leaves something waiting. */
    savedWaiting: (fields: NamedField[]) => t("saved", {
      what: list(fields),
      many: names(fields).length > 1 || fields[0]?.sectionKey === "BANK_DETAILS" || PLURAL.has(fields[0]?.systemKey ?? "") ? "yes" : "no",
    }),
  };
};
