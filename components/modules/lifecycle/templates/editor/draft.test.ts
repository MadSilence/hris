import {
  deriveLanes,
  draftFromTemplate,
  draftProblems,
  draftToWrite,
  removeItem,
  sameDraft,
  wouldCreateCycle,
  type DraftItem,
} from "./draft";
import type { Template } from "@/models/lifecycle";
import { translatorFor } from "@/test/nextIntl";
import type { LifecycleT } from "@/components/modules/lifecycle/i18n";

// The English catalogue, through the real ICU formatter.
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

describe("waiting for another task", () => {
  const items = [item("a"), item("b", { waitsFor: ["a"] }), item("c", { waitsFor: ["b"] })];

  it("sees a circle, directly or through other tasks", () => {
    expect(wouldCreateCycle(items, "a", "a")).toBe(true);
    expect(wouldCreateCycle(items, "a", "b")).toBe(true);
    expect(wouldCreateCycle(items, "a", "c")).toBe(true);
    expect(wouldCreateCycle(items, "c", "a")).toBe(false);
  });

  it("takes a removed task's waiting with it", () => {
    const left = removeItem(items, "b");
    expect(left.map((i) => i.key)).toEqual(["a", "c"]);
    expect(left.find((i) => i.key === "c")?.waitsFor).toEqual([]);
  });
});

describe("a draft and the template it saves as", () => {
  const template: Template = {
    id: "t1", type: "ONBOARDING", name: "Engineers", description: null, archivedAt: null, version: 3,
    items: [
      {
        id: "i1", position: 0, kind: "TODO", title: "Order a laptop", description: null, dueKind: "OFFSET",
        offsetDays: -7, assigneeKind: "ONBOARDING_MANAGER", assigneeUserId: null, assigneeName: null,
        assigneeProblem: null, config: {}, waitsFor: [],
      },
      {
        id: "i2", position: 1, kind: "DOCUMENT", title: "Passport", description: null, dueKind: "BEFORE_START",
        offsetDays: null, assigneeKind: "TARGET", assigneeUserId: null, assigneeName: null,
        assigneeProblem: null, config: { categoryId: "cat" }, waitsFor: [],
      },
      {
        id: "i3", position: 2, kind: "TODO", title: "Set up the laptop", description: null, dueKind: "OFFSET",
        offsetDays: -1, assigneeKind: "SPECIFIC_USER", assigneeUserId: "u1", assigneeName: "Linus",
        assigneeProblem: null, config: {}, waitsFor: ["i1"],
      },
    ],
  };

  it("names each item by its id and sends the arrows by those names, ordered along the timeline", () => {
    const draft = draftFromTemplate(template);
    const write = draftToWrite("ONBOARDING", draft, 3);
    expect(write.version).toBe(3);
    expect(write.items.map((i) => i.key)).toEqual(["i1", "i3", "i2"]);
    expect(write.items.find((i) => i.key === "i3")).toMatchObject({ waitsFor: ["i1"], assigneeUserId: "u1" });
    expect(write.items.find((i) => i.key === "i2")).toMatchObject({ dueKind: "BEFORE_START", offsetDays: null, config: { materials: null } });
    // A document task names no category any more: one an older template held is dropped.
    expect(write.items.find((i) => i.key === "i2")?.config).not.toHaveProperty("categoryId");
  });

  it("opens a template whose draft task was saved with no title", () => {
    const untitled: Template = { ...template, items: [...template.items, { ...template.items[0], id: "i4", position: 3, title: null }] };
    const write = draftToWrite("ONBOARDING", draftFromTemplate(untitled));
    expect(write.items.find((i) => i.key === "i4")).toMatchObject({ title: "", draft: true });
  });

  it("is dirty only when something a save would send has changed", () => {
    const a = draftFromTemplate(template);
    expect(sameDraft(a, draftFromTemplate(template))).toBe(true);
    expect(sameDraft(a, { ...a, items: a.items.map((i) => (i.key === "i1" ? { ...i, offsetDays: -6 } : i)) })).toBe(false);
  });

  it("gives one row per named person, after the new person, the onboarding manager and the mentor", () => {
    const lanes = deriveLanes(draftFromTemplate(template).items, t, [
      { id: "USER:u2", assigneeKind: "SPECIFIC_USER", userId: "u2", label: "Grace", problem: null },
    ]);
    expect(lanes.map((l) => l.label)).toEqual(["The new person", "Onboarding manager", "Mentor", "Linus", "Grace"]);
  });

  it("holds a save back only for what the server refuses even of a draft", () => {
    const draft = draftFromTemplate(template);
    expect(draftProblems(draft, t)).toEqual([]);
    // An untitled task is a draft, not a problem; a nameless template is.
    expect(draftProblems({ ...draft, name: " ", items: [item("x", { title: "" })] }, t))
      .toEqual(["Give the template a name."]);
    expect(draftProblems({ ...draft, items: [item("s", { kind: "SIGN", title: "Sign", assigneeKind: "ONBOARDING_MANAGER" })] }, t))
      .toHaveLength(1);
  });
});

describe("what a task carries", () => {
  const draft = (items: DraftItem[]) => ({ name: "T", description: "", items });

  it("writes a to-do's required file, a questionnaire's form and anybody's material", () => {
    const link = { type: "LINK" as const, url: "https://example.test", name: "Guide" };
    const write = draftToWrite("ONBOARDING", draft([
      item("todo", { kind: "TODO", categoryId: "cat1", materials: [link] }),
      item("q", { kind: "QUESTIONNAIRE", formId: "f1" }),
      item("ack", { kind: "ACKNOWLEDGE", materials: [link] }),
    ]));
    const byKey = Object.fromEntries(write.items.map((i) => [i.key, i.config]));
    expect(byKey.todo).toEqual({ categoryId: "cat1", materials: [link] });
    expect(byKey.q).toEqual({ formId: "f1", materials: null });
    expect(byKey.ack).toEqual({ materials: [link] });
  });

  it("saves an unfinished task as a draft instead of holding the save back", () => {
    const unfinished = draft([
      item("ack", { kind: "ACKNOWLEDGE", title: "Read" }),
      item("q", { kind: "QUESTIONNAIRE", title: "" }),
      item("named", { assigneeKind: "SPECIFIC_USER", assigneeUserId: null }),
    ]);
    expect(draftProblems(unfinished, t)).toEqual([]);
    expect(draftToWrite("ONBOARDING", unfinished).items.every((i) => i.draft === true)).toBe(true);
  });

  it("keeps a handbook page only on an acknowledgement", () => {
    const page = { type: "PAGE" as const, pageId: "p1", name: "Handbook" };
    const write = draftToWrite("ONBOARDING", draft([
      item("ack", { kind: "ACKNOWLEDGE", materials: [page] }),
      item("todo", { kind: "TODO", materials: [page] }),
    ]));
    const byKey = Object.fromEntries(write.items.map((i) => [i.key, i.config]));
    expect(byKey.ack).toEqual({ materials: [page] });
    expect(byKey.todo).toEqual({ categoryId: null, materials: null });
  });

  it("calls an offboarding's people what they are, with no mentor", () => {
    expect(deriveLanes([], t, [], "OFFBOARDING").map((l) => l.label)).toEqual(["The leaver", "Offboarding manager"]);
  });
});
