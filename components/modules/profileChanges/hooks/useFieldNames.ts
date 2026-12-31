"use client";

import { useTranslations } from "next-intl";
import { useDisplayLocale } from "@/lib/date";
import { inSentence } from "@/lib/inSentence";
import { listInSentence } from "@/lib/listInSentence";

/** Labels that are already a plural: "Certificates are", not "Certificates is". */
const PLURAL: ReadonlySet<string> = new Set([
  "CERTIFICATES", "EMERGENCY_CONTACTS", "DIETARY_NEEDS", "HOBBIES", "SKILLS", "LANGUAGES", "LINKS", "YEARS_OF_EXPERIENCE",
]);

export type NamedField = { label: string; systemKey?: string | null; sectionKey?: string | null; section?: string | null };

/** Fields named in a sentence, the bank details as one thing whichever part of them it is. */
export const useFieldNames = () => {
  const t = useTranslations("profileChanges");
  const locale = useDisplayLocale();
  const names = (fields: NamedField[]) => [...new Set(fields.map((f) => (f.sectionKey === "BANK_DETAILS" ? f.section || f.label : f.label)))];
  const list = (fields: NamedField[]) =>
    listInSentence(names(fields).map((name, at) => (at === 0 ? name : inSentence(name, locale))), "conjunction", locale);

  return {
    list,
    /** After a save that leaves something waiting. */
    savedWaiting: (fields: NamedField[]) => t("saved", {
      what: list(fields),
      many: names(fields).length > 1 || fields[0]?.sectionKey === "BANK_DETAILS" || PLURAL.has(fields[0]?.systemKey ?? "") ? "yes" : "no",
    }),
  };
};
