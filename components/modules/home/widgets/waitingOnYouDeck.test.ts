import type { TimeOffRequest } from "@/models/timeOff";
import type { Task } from "@/models/lifecycle";
import type { AgreementRow } from "@/models/hub";
import type { AskedDetail, ProfileChangeCard } from "@/models/profileChanges";
import { partialMock } from "@/test/types";
import { agreementLineKey, buildDeck, cardKey, markRead, readKey, skipCard } from "./waitingOnYouDeck";

const request = (id: string, createdAt: string, status = "PENDING") =>
  partialMock<TimeOffRequest>({ id, createdAt, status: status as TimeOffRequest["status"], userId: "u" });
const task = (id: string, kind: Task["kind"], dueDate: string | null, status: Task["status"] = "OPEN") =>
  partialMock<Task>({ id, kind, dueDate, status, title: id });

const deckOf = (overrides: Partial<Parameters<typeof buildDeck>[0]> = {}) =>
  buildDeck({
    requests: [request("late", "2026-11-10T10:00:00Z"), request("early", "2026-11-09T10:00:00Z"), request("cancel", "2026-11-11T08:00:00Z", "CANCELLATION_PENDING")],
    tasks: [
      task("t-later", "QUESTIONNAIRE", "2026-11-20"),
      task("t-soon", "SIGN", "2026-11-12"),
      task("review", "REVIEW", "2026-11-15"),
      task("approve-run", "APPROVE_AUTOMATION", null),
      task("waiting", "TODO", "2026-11-11", "WAITING"),
    ],
    failedRuns: [{ id: "run1", ruleId: "r", ruleName: "Time off approval", person: null, reason: null }],
    skipped: [],
    ...overrides,
  });

describe("Waiting on you, the deck", () => {
  it("holds what others wait on, never an ordinary task or one of the reader's own process", () => {
    const own = partialMock<Task>({ id: "own", kind: "QUESTIONNAIRE", dueDate: null, status: "OPEN", title: "own", processId: "p", subject: { id: "me", name: "Me" } });
    const deck = buildDeck({
      requests: [],
      tasks: [task("todo", "TODO", null), task("form", "QUESTIONNAIRE", null), own],
      failedRuns: [],
      userId: "me",
      skipped: [],
    });
    expect(deck.map((c) => c.key)).toEqual(["task:form"]);
  });

  it("asks the reader to finish their profile after everything dated, and only while a field is left", () => {
    const fields = [partialMock<AskedDetail>({ field: "sys:date_of_birth" })];
    const deck = deckOf({ profileFields: fields, userId: "me" });
    const profile = deck.find((c) => c.kind === "PROFILE");
    expect(profile).toEqual({ key: cardKey.profile, group: "DO", kind: "PROFILE", fields, userId: "me" });
    expect(deck.map((c) => c.kind).slice(-2)).toEqual(["PROFILE", "FAILED_RUN"]);
    expect(deckOf({ profileFields: [], userId: "me" }).some((c) => c.kind === "PROFILE")).toBe(false);
    expect(deckOf().some((c) => c.kind === "PROFILE")).toBe(false);
  });

  it("decides first (oldest first), then does (by due date), then reads", () => {
    expect(deckOf().map((c) => `${c.kind}:${c.key}`)).toEqual([
      "TIME_OFF:time-off:early",
      "TIME_OFF:time-off:late",
      "CANCELLATION:time-off:cancel",
      "AUTOMATION:task:approve-run",
      "TASK:task:t-soon",
      "REVIEW:task:review",
      "TASK:task:t-later",
      "FAILED_RUN:run:run1",
    ]);
  });

  it("puts what was skipped at the back, in the order it was skipped", () => {
    const deck = deckOf({ skipped: [cardKey.timeOff("late"), cardKey.timeOff("early")] });
    expect(deck.slice(-2).map((c) => c.key)).toEqual(["time-off:late", "time-off:early"]);
  });

  it("puts a page waiting for the reader's yes among the things to do, by its agree-by date", () => {
    const agreement = partialMock<AgreementRow>({ pageId: "p1", title: "Travel policy", dueOn: "2026-11-14", overdue: false });
    const deck = deckOf({ agreements: [agreement] });
    expect(deck.filter((c) => c.group === "DO").map((c) => c.key)).toEqual(["task:t-soon", "agree:p1", "task:review", "task:t-later"]);
    expect(deck.find((c) => c.kind === "AGREE")).toMatchObject({ key: cardKey.agreement("p1"), agreement });
  });

  it("says 'was updated' only for a page the person agreed to before, nothing for a new one", () => {
    expect(agreementLineKey({ what: "NEW", agreedVersion: null })).toBeNull();
    expect(agreementLineKey({ what: "CHANGED", agreedVersion: 1 })).toBe("wasUpdated");
    expect(agreementLineKey({ what: "OVERDUE", agreedVersion: 1 })).toBe("wasUpdated");
  });

  it("a failed run marked as read leaves the deck for good, and skipping keeps the mark", () => {
    const read = markRead([cardKey.run("run1")], cardKey.run("run1"));
    expect(read).toEqual([readKey(cardKey.run("run1"))]);
    const deck = deckOf({ skipped: read });
    expect(deck.map((c) => c.key)).not.toContain("run:run1");
    expect(skipCard(read, "time-off:early", deck)).toEqual([readKey(cardKey.run("run1")), "time-off:early"]);
  });

  it("skipping sends the card last and forgets keys that are no longer in the deck", () => {
    const deck = deckOf();
    expect(skipCard(["gone:1", "time-off:late"], "time-off:early", deck)).toEqual(["time-off:late", "time-off:early"]);
  });
});

describe("Waiting on you, colleagues' own profiles", () => {
  const change = (id: string, askedAt: string) => partialMock<ProfileChangeCard>({ id, askedAt });

  it("puts a change to approve among the decisions", () => {
    const deck = buildDeck({ requests: [], tasks: [task("t", "SIGN", null)], failedRuns: [], skipped: [], profileChanges: [change("c1", "2026-11-10T10:00:00Z")] });
    expect(deck.map((c) => `${c.group}:${c.key}`)).toEqual(["DECIDE:profile-change:c1", "DO:task:t"]);
  });

  it("holds a request for details, though an ordinary task is not in it", () => {
    const details = partialMock<Task>({ id: "d", kind: "FILL_FIELDS", source: "DETAILS", dueDate: null, status: "OPEN", title: "d", processId: null, subject: { id: "me", name: "Me" } });
    expect(buildDeck({ requests: [], tasks: [details], failedRuns: [], userId: "me", skipped: [] }).map((c) => c.key)).toEqual(["task:d"]);
  });
});
