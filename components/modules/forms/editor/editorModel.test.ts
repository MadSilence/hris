import type { FormQuestion } from "@/models/forms";
import {
  backHref,
  conditionCandidates,
  duplicateQuestion,
  keepConditionsValid,
  moveQuestion,
  removeOption,
  removeQuestion,
  renameOption,
  restoreQuestion,
  withType,
} from "./editorModel";

const q = (id: string, rest: Partial<FormQuestion> = {}): FormQuestion => ({ id, type: "SHORT_TEXT", label: id, required: true, ...rest });

const parking = () => q("parking", { type: "YES_NO" });
const plate = () => q("plate", { condition: { questionId: "parking", answer: "YES" } });
const size = () => q("size", { type: "SINGLE_CHOICE", options: ["S", "M"] });
const ids = (list: FormQuestion[]) => list.map((x) => x.id);
const conditionOf = (list: FormQuestion[], id: string) => list.find((x) => x.id === id)?.condition ?? null;

describe("keepConditionsValid", () => {
  it("keeps a condition on an earlier question with that answer", () => {
    const list = [parking(), plate()];
    expect(keepConditionsValid(list)).toBe(list);
  });

  it("drops one that points at a later, missing or free-text question, or at an answer no longer offered", () => {
    expect(conditionOf(keepConditionsValid([plate(), parking()]), "plate")).toBeNull();
    expect(conditionOf(keepConditionsValid([plate()]), "plate")).toBeNull();
    expect(conditionOf(keepConditionsValid([q("parking"), plate()]), "plate")).toBeNull();
    expect(conditionOf(keepConditionsValid([size(), q("x", { condition: { questionId: "size", answer: "XL" } })]), "x")).toBeNull();
  });
});

describe("moveQuestion", () => {
  it("drops the condition of a question moved above the one it waits on", () => {
    const moved = moveQuestion([parking(), plate()], "plate", "parking");
    expect(ids(moved)).toEqual(["plate", "parking"]);
    expect(conditionOf(moved, "plate")).toBeNull();
  });

  it("keeps it when the order still puts the earlier question first", () => {
    const moved = moveQuestion([parking(), plate(), size()], "size", "parking");
    expect(ids(moved)).toEqual(["size", "parking", "plate"]);
    expect(conditionOf(moved, "plate")).toEqual({ questionId: "parking", answer: "YES" });
  });
});

describe("removeQuestion and restoreQuestion", () => {
  it("removes the conditions that waited on it, and Undo gives them back", () => {
    const { questions, removed } = removeQuestion([parking(), plate(), size()], "parking");
    expect(ids(questions)).toEqual(["plate", "size"]);
    expect(conditionOf(questions, "plate")).toBeNull();

    const back = restoreQuestion(questions, removed!);
    expect(ids(back)).toEqual(["parking", "plate", "size"]);
    expect(conditionOf(back, "plate")).toEqual({ questionId: "parking", answer: "YES" });
  });

  it("keeps edits made since, and a condition given meanwhile", () => {
    const { questions, removed } = removeQuestion([parking(), size(), plate()], "parking");
    const edited = questions.map((x) =>
      x.id === "plate" ? { ...x, label: "Plate", condition: { questionId: "size", answer: "M" } } : x,
    );
    const back = restoreQuestion(edited, removed!);
    expect(back.find((x) => x.id === "plate")).toMatchObject({ label: "Plate", condition: { questionId: "size", answer: "M" } });
  });

  it("does not restore twice", () => {
    const { questions, removed } = removeQuestion([parking()], "parking");
    const once = restoreQuestion(questions, removed!);
    expect(restoreQuestion(once, removed!)).toBe(once);
  });
});

describe("options", () => {
  it("a condition follows its option as it is retyped", () => {
    const list = [size(), q("x", { condition: { questionId: "size", answer: "M" } })];
    const typed = renameOption(renameOption(list, "size", 1, "Me"), "size", 1, "Medium");
    expect(conditionOf(typed, "x")).toEqual({ questionId: "size", answer: "Medium" });
  });

  it("removing the option drops the condition on it", () => {
    const list = [size(), q("x", { condition: { questionId: "size", answer: "M" } })];
    expect(conditionOf(removeOption(list, "size", 1), "x")).toBeNull();
  });

  it("changing the type away from a fixed set of answers drops the conditions on it", () => {
    const list = [parking(), plate()];
    const changed = keepConditionsValid(list.map((x) => (x.id === "parking" ? withType(x, "SHORT_TEXT") : x)));
    expect(conditionOf(changed, "plate")).toBeNull();
  });

  it("a change between the two choice types keeps the options", () => {
    expect(withType(size(), "MULTIPLE_CHOICE").options).toEqual(["S", "M"]);
    expect(withType(q("t"), "SINGLE_CHOICE").options).toEqual(["", ""]);
  });
});

describe("conditionCandidates", () => {
  it("offers only earlier questions with answers to pick", () => {
    const list = [parking(), q("text"), q("empty", { type: "SINGLE_CHOICE", options: ["", ""] }), size(), plate()];
    expect(ids(conditionCandidates(list, "plate"))).toEqual(["parking", "size"]);
    expect(conditionCandidates(list, "parking")).toEqual([]);
  });
});

describe("duplicateQuestion", () => {
  it("puts a copy right under it, under a new id", () => {
    const { questions, copyId } = duplicateQuestion([parking(), plate(), size()], "plate");
    expect(questions).toHaveLength(4);
    expect(questions[2].id).toBe(copyId);
    expect(questions[2]).toMatchObject({ label: "plate", condition: { questionId: "parking", answer: "YES" } });
  });
});

describe("backHref", () => {
  it("accepts a path inside the app only", () => {
    expect(backHref("/processes/templates/1")).toBe("/processes/templates/1");
    expect(backHref("//evil.example")).toBe("/forms");
    expect(backHref("/\\evil.example")).toBe("/forms");
    expect(backHref("https://evil.example")).toBe("/forms");
    expect(backHref(null)).toBe("/forms");
  });
});
