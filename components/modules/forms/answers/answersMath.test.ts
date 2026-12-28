import { partialMock } from "@/test/types";
import type { QuestionSummary, Sending, SendingPerson, SendingRow } from "@/models/forms";
import { answeredOnly, cardKind, dueWhen, fileHref, filterPeople, isYesNo, percent, remindableCount } from "./answersMath";

const sending = (row: Partial<SendingRow>): Pick<Sending, "row"> => ({ row: partialMock<SendingRow>({ closedAt: null, remindable: 0, ...row }) });

const person = (name: string, answered: boolean, over: Partial<SendingPerson> = {}): SendingPerson => ({
  recipientId: `r-${name}`,
  person: { id: `u-${name}`, name, avatarUrl: null, jobTitle: name === "Anna Smith" ? "Product manager" : null, team: "Design" },
  answered,
  answeredAt: answered ? "2026-12-08T10:00:00Z" : null,
  remindable: !answered,
  mayRead: answered,
  ...over,
});

const summary = (over: Partial<QuestionSummary>): QuestionSummary => ({
  questionId: "q",
  type: "SHORT_TEXT",
  label: "Q",
  answers: 1,
  counts: null,
  average: null,
  lowest: null,
  highest: null,
  samples: null,
  ...over,
});

describe("remindableCount", () => {
  it("is the people who may be reminded today while the sending is open", () => {
    expect(remindableCount(sending({ remindable: 46 }))).toBe(46);
  });
  it("is nobody once the sending is closed", () => {
    expect(remindableCount(sending({ remindable: 46, closedAt: "2026-12-14T10:00:00Z" }))).toBe(0);
  });
});

describe("percent", () => {
  it("rounds to whole per cents and survives an empty whole", () => {
    expect(percent(96, 142)).toBe(68);
    expect(percent(0, 0)).toBe(0);
  });
});

describe("dueWhen", () => {
  it("counts calendar days", () => {
    expect(dueWhen("2026-12-14", "2026-12-14")).toEqual({ kind: "today" });
    expect(dueWhen("2026-12-15", "2026-12-14")).toEqual({ kind: "tomorrow" });
    expect(dueWhen("2026-12-20", "2026-12-14")).toEqual({ kind: "inDays", days: 6 });
    expect(dueWhen("2026-12-13", "2026-12-14")).toEqual({ kind: "passed" });
  });
  it("crosses a month and a year", () => {
    expect(dueWhen("2027-01-02", "2026-12-31")).toEqual({ kind: "inDays", days: 2 });
  });
});

describe("filterPeople", () => {
  const people = [person("Anna Smith", true), person("David Lee", false), person("Grace Kim", false)];
  it("filters by chip and keeps the order", () => {
    expect(filterPeople(people, "WAITING", "").map((p) => p.person?.name)).toEqual(["David Lee", "Grace Kim"]);
    expect(filterPeople(people, "ANSWERED", "").map((p) => p.person?.name)).toEqual(["Anna Smith"]);
  });
  it("searches name, job title and team", () => {
    expect(filterPeople(people, "ALL", "product").map((p) => p.person?.name)).toEqual(["Anna Smith"]);
    expect(filterPeople(people, "ALL", "design")).toHaveLength(3);
  });
  it("pages only through those who answered", () => {
    expect(answeredOnly(people).map((p) => p.recipientId)).toEqual(["r-Anna Smith"]);
  });
  it("does not page to an answer whose person the reader may not read", () => {
    expect(answeredOnly([person("Anna Smith", true), person("Ben Hill", true, { mayRead: false })]).map((p) => p.recipientId)).toEqual(["r-Anna Smith"]);
  });
});

describe("cardKind", () => {
  it("draws each question by what came back", () => {
    expect(cardKind(summary({ type: "SCALE", counts: [] }))).toBe("SCALE");
    expect(cardKind(summary({ type: "YES_NO", counts: [] }))).toBe("SHARES");
    expect(cardKind(summary({ type: "FILE" }))).toBe("FILES");
    expect(cardKind(summary({ type: "NUMBER", average: 1.6 }))).toBe("NUMBER");
    expect(cardKind(summary({ type: "PROFILE_FIELD", average: 3 }))).toBe("NUMBER");
    expect(cardKind(summary({ type: "PROFILE_FIELD", lowest: "2027-01-04", highest: "2027-03-01" }))).toBe("DATE");
    expect(cardKind(summary({ type: "LONG_TEXT" }))).toBe("TEXT");
  });
  it("tells Yes/No counts from options", () => {
    expect(isYesNo([{ answer: "YES", count: 1 }, { answer: "NO", count: 2 }])).toBe(true);
    expect(isYesNo([{ answer: "Berlin", count: 1 }])).toBe(false);
  });
});

describe("fileHref", () => {
  it("names the sending the file is read from", () => {
    expect(fileHref({ fileId: "f1", name: "a.jpg", size: 1 }, "s1")).toBe("/api/forms/files/f1?sending=s1");
    expect(fileHref({ fileId: "f1", name: "a.jpg", size: 1 }, null)).toBe("/api/forms/files/f1");
  });
});
