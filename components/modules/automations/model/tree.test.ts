import type { AutomationDefinition, StepSpec } from "@/models/automations";
import {
  emptyDefinition,
  flatten,
  insertStep,
  moveStep,
  newStep,
  newStepId,
  moveStepAfter,
  findStep,
  numbers,
  dependants,
  dependsOnSkippable,
  offersIfFails,
  skipsOnFailure,
  removeStep,
  stepsAbove,
  unsignedDocumentWait,
  updateStep,
} from "./tree";

const notify = (id: string): StepSpec => ({ id, type: "NOTIFY", recipients: [], text: id });

const tree = (): AutomationDefinition => ({
  ...emptyDefinition(),
  steps: [
    notify("a"),
    {
      id: "ok",
      type: "REQUEST_APPROVAL",
      approved: [notify("b"), notify("c")],
      declined: [notify("d")],
    },
  ],
});

describe("the step tree", () => {
  it("reads flat: the trunk, then each path of a branch point", () => {
    expect(flatten(tree()).map((n) => [n.step.id, n.path, n.previous])).toEqual([
      ["a", "", -1],
      ["ok", "", 0],
      ["b", "ok=approved", 1],
      ["c", "ok=approved", 2],
      ["d", "ok=declined", 1],
    ]);
  });

  it("numbers the trunk 1, 2 and each path with its letter", () => {
    expect(numbers(tree())).toEqual({ a: "1", ok: "2", b: "3A", c: "4A", d: "3B" });
  });

  it("puts a step after another on its line, and first on a path after a branch point", () => {
    const after = insertStep(tree(), notify("x"), { kind: "after", stepId: "b" });
    expect(numbers(after).x).toBe("4A");
    const afterBranch = insertStep(tree(), notify("y"), { kind: "after", stepId: "ok" });
    expect(flatten(afterBranch).find((n) => n.step.id === "y")?.path).toBe("ok=approved");
  });

  it("gives a branch point inserted mid-line the rest of the line as its first path", () => {
    const d: AutomationDefinition = { ...emptyDefinition(), steps: [notify("a"), notify("b")] };
    const split = newStep("sp", "SPLIT");
    const next = insertStep(d, split, { kind: "after", stepId: "a" });
    expect(next.steps.map((s) => s.id)).toEqual(["a", "sp"]);
    expect(next.steps[1].paths?.[0].steps.map((s) => s.id)).toEqual(["b"]);
  });

  it("removes a branch point and keeps its first path's steps", () => {
    const next = removeStep(tree(), "ok");
    expect(next.steps.map((s) => s.id)).toEqual(["a", "b", "c"]);
  });

  it("updates, moves and names steps by id", () => {
    const d = updateStep(tree(), "c", (s) => ({ ...s, text: "changed" }));
    expect(flatten(d)[3].step.text).toBe("changed");
    const moved = moveStep(d, "c", -1);
    expect(moved.steps[1].approved?.map((s) => s.id)).toEqual(["c", "b"]);
    expect(newStepId(d)).not.toMatch(/^(a|ok|b|c|d)$/);
    expect(stepsAbove(d, "c").map((s) => s.id)).toEqual(["b", "ok", "a"]);
  });
});

describe("If it fails", () => {
  const task: StepSpec = { id: "t", type: "CREATE_TASK", title: "Book", ifFails: "SKIP" };
  const wait: StepSpec = { id: "w", type: "WAIT_UNTIL", until: "TASK_DONE", taskStepId: "t", maxDays: 10 };
  const d: AutomationDefinition = { ...emptyDefinition(), steps: [task, wait, notify("n")] };

  it("is offered on a step that does something, not on a wait or a branch point", () => {
    expect(offersIfFails(task)).toBe(true);
    expect(offersIfFails(wait)).toBe(false);
    expect(offersIfFails(newStep("s", "SPLIT"))).toBe(false);
    expect(skipsOnFailure({ ...wait, ifFails: "SKIP" })).toBe(false);
  });

  it("a Wait until on a step that may be skipped depends on it", () => {
    expect(dependants(d, "t").map((s) => s.id)).toEqual(["w"]);
    expect(dependsOnSkippable(d, wait)?.id).toBe("t");
    expect(dependsOnSkippable({ ...d, steps: [{ ...task, ifFails: null }, wait] }, wait)).toBeNull();
    expect(dependsOnSkippable(d, notify("n"))).toBeNull();
  });
});

describe("{document} after a wait that goes on", () => {
  const sign: StepSpec = { id: "sg", type: "SIGN_DOCUMENT", title: "Offer letter" };
  const wait = (onTimeout: StepSpec["onTimeout"]): StepSpec => ({ id: "w", type: "WAIT_UNTIL", until: "TASK_DONE", taskStepId: "sg", maxDays: 10, onTimeout });
  const told: StepSpec = { id: "n", type: "NOTIFY", recipients: [{ kind: "MANAGER" }], text: "Signed: {document}" };
  const def = (...steps: StepSpec[]): AutomationDefinition => ({ ...emptyDefinition(), steps });

  it("warns on a step using {document} below a signing wait that goes on", () => {
    expect(unsignedDocumentWait(def(sign, wait("CONTINUE"), told), told)?.id).toBe("w");
    const email: StepSpec = { id: "e", type: "SEND_EMAIL", recipients: [{ kind: "PERSON" }], subject: "Hi", body: "{document}" };
    expect(unsignedDocumentWait(def(sign, wait("CONTINUE"), email), email)?.id).toBe("w");
  });

  it("says nothing when the wait stops, waits for a task, or the step does not use {document}", () => {
    expect(unsignedDocumentWait(def(sign, wait("STOP"), told), told)).toBeNull();
    expect(unsignedDocumentWait(def(sign, wait("STOP_AND_TELL"), told), told)).toBeNull();
    const task: StepSpec = { id: "sg", type: "CREATE_TASK", title: "Book" };
    expect(unsignedDocumentWait(def(task, wait("CONTINUE"), told), told)).toBeNull();
    const plain = { ...told, text: "Signed: {fullName}" };
    expect(unsignedDocumentWait(def(sign, wait("CONTINUE"), plain), plain)).toBeNull();
    // The step above the wait is not after it.
    expect(unsignedDocumentWait(def(sign, told, wait("CONTINUE")), told)).toBeNull();
  });
});

describe("a removed step", () => {
  const wait: StepSpec = { id: "s2", type: "WAIT_UNTIL", until: "TASK_DONE", taskStepId: "s3", maxDays: 10 };
  const live: AutomationDefinition = { ...emptyDefinition(), steps: [notify("s1"), { id: "s3", type: "CREATE_TASK", title: "Book" }, wait] };

  it("never gives its id to the next one while the live version has it", () => {
    const next = removeStep(live, "s3");
    expect(newStepId(next, live)).toBe("s4");
    expect(newStepId(live)).toBe("s4");
  });

  it("leaves the wait for it without a task", () => {
    expect(findStep(removeStep(live, "s3"), "s2")?.taskStepId).toBeNull();
    expect(findStep(removeStep(live, "s1"), "s2")?.taskStepId).toBe("s3");
  });

  it("is not a moved one: the wait keeps its task", () => {
    expect(findStep(moveStepAfter(live, "s3", { kind: "trunkStart" }), "s2")?.taskStepId).toBe("s3");
  });
});
