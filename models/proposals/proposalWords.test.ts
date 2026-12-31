import { createTranslator } from "next-intl";
import type { AppLocale } from "@/i18n/locales";
import { messagesFor } from "@/i18n/messages";
import { pseudoMessage } from "@/i18n/pseudo";
import { say, type Wording } from "./proposalWords";

const wordingIn = (locale: AppLocale): Wording => {
  const t = createTranslator({ locale, messages: messagesFor(locale), namespace: "assistant.proposal" });
  return {
    t: (key, values) => (t as unknown as (k: string, v: Record<string, string | number>) => string)(key, values),
    date: (iso) => `<${iso}>`,
    range: (start, end) => `<${start}..${end}>`,
    role: (key) => `[${key}]`,
  };
};

describe("a proposal card's words", () => {
  it("shows data as it is and words a phrase from the reader's catalogue", () => {
    expect(say("Ann Lee", wordingIn("en-XA"))).toBe("Ann Lee");
    expect(say({ key: "row.dates" }, wordingIn("en"))).toBe("Dates");
    expect(say({ key: "row.dates" }, wordingIn("en-XA"))).toBe(pseudoMessage("Dates"));
    expect(say({ key: "value.amount", values: { unit: "working", count: 5 } }, wordingIn("en"))).toBe("5 working days");
    expect(say({ key: "value.amount", values: { unit: "calendar", count: 1 } }, wordingIn("en"))).toBe("1 day");
  });

  it("formats a date and a span through the wording, and one day as one date", () => {
    const en = wordingIn("en");
    expect(say({ key: "row.loggedOn", values: { date: { date: "2026-07-13" } } }, en)).toBe("Logged on <2026-07-13>");
    expect(say({ key: "value.date", values: { date: { dates: ["2026-07-13", "2026-07-17"] } } }, en)).toBe("<2026-07-13..2026-07-17>");
    expect(say({ key: "value.date", values: { date: { dates: ["2026-07-13", "2026-07-13"] } } }, en)).toBe("<2026-07-13>");
  });

  it("names one person or counts several in an assignment's title", () => {
    const en = wordingIn("en");
    const one = { count: 1, name: "Ann Lee", hasTarget: "yes", target: "Design", noun: "team" };
    expect(say({ key: "title.assignment", values: one }, en)).toBe("Assign Ann Lee to Design");
    expect(say({ key: "title.assignment", values: { ...one, count: 21, name: "" } }, en)).toBe("Assign 21 people to Design");
    expect(say({ key: "title.assignment", values: { ...one, count: 3, hasTarget: "no", target: "" } }, en)).toBe(
      "Assign 3 people to the team",
    );
  });
});
