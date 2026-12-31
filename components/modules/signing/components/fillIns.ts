import type { FillIn, FillInProblem, FillInValues, SigningParty } from "@/api/modules/signing/dto";

/** The server's own checks, run first so an empty field is said at once. */
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE = /^[+0-9 ()./-]+$/;
export const FILL_IN_MAX = 200;

/** How much room the document leaves for each kind, in PDF points — as the server prints them. */
export const FILL_IN_ROOM: Record<FillIn["kind"], number> = { TEXT: 180, EMAIL: 180, PHONE: 127.5, DATE: 112.5, ADDRESS: 315 };

/** Known already: from the profile, or the address the link was sent to. The server ignores a typed value for these. */
export const isKnown = (fillIn: FillIn): boolean => fillIn.source === "PROFILE" || fillIn.source === "EMAIL";

/** Somebody in the company has their email in the profile too; a guest's is only where the link went. */
export const isFromProfile = (fillIn: FillIn, party: SigningParty): boolean =>
  fillIn.source === "PROFILE" || (fillIn.source === "EMAIL" && party.kind === "member");

const problemOf = (fillIn: FillIn, value: string): FillInProblem["problem"] | null => {
  if (!value) return "MISSING";
  if (fillIn.kind === "EMAIL" && !EMAIL.test(value)) return "INVALID";
  if (fillIn.kind === "PHONE") {
    const digits = value.replace(/\D/g, "").length;
    if (!PHONE.test(value) || digits < 7 || digits > 15) return "INVALID";
  }
  return null;
};

/** What is wrong with the typed values, in the text's order. */
export const fillInProblemsOf = (asked: FillIn[], values: FillInValues): FillInProblem[] =>
  asked.flatMap((one) => {
    const problem = problemOf(one, (values[one.id] ?? "").trim());
    return problem ? [{ id: one.id, problem }] : [];
  });

/** "Bank account" inside a sentence is "bank account"; an abbreviation stays: "IBAN". */
export const thingInSentence = (name: string, locale: string | undefined): string => {
  const trimmed = name.trim();
  const [first = "", second = ""] = trimmed;
  return second && second === second.toLocaleUpperCase(locale) && second !== second.toLocaleLowerCase(locale)
    ? trimmed
    : first.toLocaleLowerCase(locale) + trimmed.slice(1);
};
