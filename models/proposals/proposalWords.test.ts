import { createTranslator } from "next-intl";
import { messagesFor } from "@/i18n/messages";
import { say, type Wording } from "./proposalWords";

const wordingIn = (locale: "en" | "ru"): Wording => {
  const t = createTranslator({ locale, messages: messagesFor(locale), namespace: "assistant.proposal" });
  return {
    t: (key, values) => (t as unknown as (k: string, v: Record<string, string | number>) => string)(key, values),
    date: (iso) => `<${iso}>`,
    range: (start, end) => `<${start}..${end}>`,
  };
};

describe("a proposal card's words", () => {
  it("shows data as it is and words a phrase from the reader's catalogue", () => {
    expect(say("Ann Lee", wordingIn("ru"))).toBe("Ann Lee");
    expect(say({ key: "row.dates" }, wordingIn("ru"))).toBe("Даты");
    expect(say({ key: "value.amount", values: { unit: "working", count: 5 } }, wordingIn("ru"))).toBe("5 рабочих дней");
    expect(say({ key: "value.amount", values: { unit: "calendar", count: 2 } }, wordingIn("ru"))).toBe("2 дня");
  });

  it("formats a date and a span through the wording, and one day as one date", () => {
    const en = wordingIn("en");
    expect(say({ key: "row.loggedOn", values: { date: { date: "2026-07-13" } } }, en)).toBe("Logged on <2026-07-13>");
    expect(say({ key: "value.date", values: { date: { dates: ["2026-07-13", "2026-07-17"] } } }, en)).toBe("<2026-07-13..2026-07-17>");
    expect(say({ key: "value.date", values: { date: { dates: ["2026-07-13", "2026-07-13"] } } }, en)).toBe("<2026-07-13>");
  });

  it("names one person or counts several in an assignment's title", () => {
    const ru = wordingIn("ru");
    const one = { count: 1, name: "Ann Lee", hasTarget: "yes", target: "Design", noun: "team" };
    expect(say({ key: "title.assignment", values: one }, ru)).toBe("Назначить Ann Lee: Design");
    expect(say({ key: "title.assignment", values: { ...one, count: 21, name: "" } }, ru)).toBe("Назначить 21 человека: Design");
    expect(say({ key: "title.assignment", values: { ...one, count: 3, hasTarget: "no", target: "" } }, wordingIn("en"))).toBe(
      "Assign 3 people to the team",
    );
  });
});
