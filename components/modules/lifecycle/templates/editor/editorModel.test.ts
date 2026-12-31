import { translatorFor } from "@/test/nextIntl";
import type { LifecycleT } from "@/components/modules/lifecycle/i18n";
import type { DraftItem, Lane } from "./draft";
import {
  cellItems,
  directionOf,
  draftReasonOf,
  dueText,
  firstDayOf,
  laterPredecessor,
  moveTask,
  onLinkPage,
  phaseOfItem,
  timingOf,
} from "./editorModel";

const t = translatorFor("lifecycle") as unknown as LifecycleT;

const item = (key: string, over: Partial<DraftItem> = {}): DraftItem => ({
  key,
  kind: "TODO",
  title: key.toUpperCase(),
  description: "",
  dueKind: "OFFSET",
  offsetDays: 0,
  assigneeKind: "TARGET",
  assigneeUserId: null,
  assigneeName: null,
  assigneeProblem: null,
  attributeIds: [],
  categoryId: null,
  materials: [],
  formId: null,
  waitsFor: [],
  ...over,
});

const lane = (id: string, over: Partial<Lane> = {}): Lane => ({
  id, assigneeKind: id === "TARGET" || id === "ONBOARDING_MANAGER" || id === "MENTOR" ? id : "SPECIFIC_USER",
  userId: id.startsWith("USER:") ? id.slice(5) : null, label: id, problem: null, ...over,
});

describe("a task's phase", () => {
  it("puts an onboarding task's offset in its column: before, Day 1, 1–6, 7–30, later", () => {
    const at = (offsetDays: number) => phaseOfItem("ONBOARDING", { dueKind: "OFFSET", offsetDays });
    expect(phaseOfItem("ONBOARDING", { dueKind: "BEFORE_START", offsetDays: null })).toBe("BEFORE_START");
    expect(at(-10)).toBe("BEFORE_START");
    expect(at(0)).toBe("DAY_1");
    expect(at(1)).toBe("WEEK_1");
    expect(at(6)).toBe("WEEK_1");
    expect(at(7)).toBe("MONTH_1");
    expect(at(30)).toBe("MONTH_1");
    expect(at(31)).toBe("LATER");
  });

  it("counts an offboarding around its last day", () => {
    expect(phaseOfItem("OFFBOARDING", { dueKind: "BEFORE_START", offsetDays: null })).toBe("BY_LAST_DAY");
    expect(phaseOfItem("OFFBOARDING", { dueKind: "OFFSET", offsetDays: 0 })).toBe("LAST_DAY");
    expect(phaseOfItem("OFFBOARDING", { dueKind: "OFFSET", offsetDays: 3 })).toBe("AFTER_LAST_DAY");
  });

  it("lands a dropped task on its new phase's first day, which is in that phase", () => {
    for (const phase of ["BEFORE_START", "DAY_1", "WEEK_1", "MONTH_1", "LATER"] as const) {
      expect(phaseOfItem("ONBOARDING", firstDayOf(phase))).toBe(phase);
    }
    for (const phase of ["BY_LAST_DAY", "LAST_DAY", "AFTER_LAST_DAY"] as const) {
      expect(phaseOfItem("OFFBOARDING", firstDayOf(phase))).toBe(phase);
    }
  });

  it("says the due pill as drawn", () => {
    expect(dueText(t, "ONBOARDING", { dueKind: "OFFSET", offsetDays: -10 })).toBe("10 days before");
    expect(dueText(t, "ONBOARDING", { dueKind: "OFFSET", offsetDays: -1 })).toBe("1 day before");
    expect(dueText(t, "ONBOARDING", { dueKind: "OFFSET", offsetDays: 26 })).toBe("26 days after");
    expect(dueText(t, "ONBOARDING", { dueKind: "OFFSET", offsetDays: 0 })).toBe("Day 1");
    expect(dueText(t, "ONBOARDING", { dueKind: "BEFORE_START", offsetDays: null })).toBe("By the start day");
    expect(dueText(t, "OFFBOARDING", { dueKind: "OFFSET", offsetDays: 0 })).toBe("Last day");
    expect(dueText(t, "OFFBOARDING", { dueKind: "BEFORE_START", offsetDays: null })).toBe("By the last day");
  });

  it("turns the window's number and direction into a due and back", () => {
    expect(timingOf("BEFORE", 3)).toEqual({ dueKind: "OFFSET", offsetDays: -3 });
    expect(timingOf("AFTER", 0)).toEqual({ dueKind: "OFFSET", offsetDays: 1 });
    expect(timingOf("BY", 5)).toEqual({ dueKind: "BEFORE_START", offsetDays: null });
    expect(directionOf(timingOf("ON", 4))).toBe("ON");
    expect(directionOf({ dueKind: "OFFSET", offsetDays: -2 })).toBe("BEFORE");
  });
});

describe("moving a task", () => {
  const items = [
    item("a", { offsetDays: -7, assigneeKind: "SPECIFIC_USER", assigneeUserId: "pc", assigneeName: "Peter" }),
    item("b", { offsetDays: 2 }),
    item("c", { offsetDays: 3 }),
  ];

  it("to another person changes only who does it", () => {
    const moved = moveTask(items, "ONBOARDING", "b", { lane: lane("ONBOARDING_MANAGER"), phase: "WEEK_1" });
    expect(moved.find((i) => i.key === "b")).toMatchObject({ assigneeKind: "ONBOARDING_MANAGER", offsetDays: 2 });
  });

  it("to a named person gives it to them", () => {
    const moved = moveTask(items, "ONBOARDING", "b", { lane: lane("USER:pc", { label: "Peter" }), phase: "WEEK_1" });
    expect(moved.find((i) => i.key === "b")).toMatchObject({ assigneeKind: "SPECIFIC_USER", assigneeUserId: "pc", assigneeName: "Peter" });
  });

  it("to another phase puts it on that phase's first day", () => {
    const moved = moveTask(items, "ONBOARDING", "b", { lane: lane("TARGET"), phase: "MONTH_1" });
    expect(moved.find((i) => i.key === "b")).toMatchObject({ offsetDays: 7, assigneeKind: "TARGET" });
  });

  it("onto a card takes its day and goes just before it", () => {
    const moved = moveTask(items, "ONBOARDING", "c", { lane: lane("TARGET"), phase: "WEEK_1", beforeKey: "b" });
    expect(moved.map((i) => i.key)).toEqual(["a", "c", "b"]);
    expect(moved.find((i) => i.key === "c")?.offsetDays).toBe(2);
    expect(cellItems(moved, "ONBOARDING", "TARGET", "WEEK_1").map((i) => i.key)).toEqual(["c", "b"]);
  });

  it("onto itself changes nothing", () => {
    expect(moveTask(items, "ONBOARDING", "b", { lane: lane("TARGET"), phase: "WEEK_1", beforeKey: "b" })).toBe(items);
  });

  it("says when a task now waits for one that comes later, without refusing it", () => {
    const list = [item("check", { offsetDays: 26 }), item("review", { offsetDays: 30, waitsFor: ["check"] })];
    expect(laterPredecessor(list, list[1])).toBeNull();
    const moved = moveTask(list, "ONBOARDING", "review", { lane: lane("TARGET"), phase: "WEEK_1" });
    const review = moved.find((i) => i.key === "review") as DraftItem;
    expect(review.offsetDays).toBe(1);
    expect(laterPredecessor(moved, review)?.key).toBe("check");
  });
});

describe("a draft task", () => {
  it("names the first thing it lacks, in the server's order", () => {
    expect(draftReasonOf(item("x", { title: " " }))).toBe("NO_TITLE");
    expect(draftReasonOf(item("x", { assigneeKind: "SPECIFIC_USER" }))).toBe("NO_PERSON");
    expect(draftReasonOf(item("x", { kind: "FILL_FIELDS" }))).toBe("NO_FIELDS");
    expect(draftReasonOf(item("x", { kind: "ACKNOWLEDGE" }))).toBe("NO_MATERIAL");
    expect(draftReasonOf(item("x", { kind: "QUESTIONNAIRE" }))).toBe("NO_FORM");
    expect(draftReasonOf(item("x", { kind: "SIGN" }))).toBe("NO_DOCUMENT_TEMPLATE");
    expect(draftReasonOf(item("x"))).toBeNull();
  });

  it("is one whose document nobody can sign here, once the templates are known", () => {
    const sign = item("x", { kind: "SIGN", templateId: "contract" });
    expect(draftReasonOf(sign)).toBeNull();
    expect(draftReasonOf(sign, new Set(["contract"]))).toBeNull();
    expect(draftReasonOf(sign, new Set(["other"]))).toBe("DOCUMENT_NOT_SIGNABLE");
  });

  it("is one whose form could not be sent, once the forms are known", () => {
    const asks = item("x", { kind: "QUESTIONNAIRE", formId: "pulse" });
    expect(draftReasonOf(asks)).toBeNull();
    expect(draftReasonOf(asks, null, new Set(["other"]))).toBeNull();
    expect(draftReasonOf(asks, null, new Set(["pulse"]))).toBe("FORM_NOT_READY");
  });

  it("is on the link page when it is the new person's and due before day 1", () => {
    expect(onLinkPage("ONBOARDING", item("x", { offsetDays: -3 }))).toBe(true);
    expect(onLinkPage("ONBOARDING", item("x", { dueKind: "BEFORE_START", offsetDays: null }))).toBe(true);
    expect(onLinkPage("ONBOARDING", item("x", { offsetDays: 0 }))).toBe(false);
    expect(onLinkPage("ONBOARDING", item("x", { offsetDays: -3, assigneeKind: "ONBOARDING_MANAGER" }))).toBe(false);
    expect(onLinkPage("OFFBOARDING", item("x", { offsetDays: -3 }))).toBe(false);
  });
});
