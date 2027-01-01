import { newStep } from "@/components/modules/automations/model/tree";
import type { AutomationDefinition } from "@/models/automations";
import { completed, draftChanges } from "./draftChanges";

const before: AutomationDefinition = {
  trigger: { type: "EVENT", event: "TIME_OFF_REQUESTED" },
  conditions: { filters: [], excludeUserIds: [] },
  steps: [newStep("s1", "NOTIFY"), newStep("s2", "NOTIFY")],
  latePolicy: "RUN_LATE",
  lateWindowDays: null,
};

describe("what an answer changes in a flow", () => {
  it("is nothing when it holds the same flow written shorter", () => {
    const answer = { steps: before.steps, trigger: { event: "TIME_OFF_REQUESTED", type: "EVENT" } } as AutomationDefinition;
    expect(draftChanges(before, completed(answer, before))).toEqual([]);
    expect(completed(answer, before).conditions).toEqual({ filters: [], excludeUserIds: [] });
  });

  it("keeps who the flow runs for when the answer forgets to say, and takes it off when the answer sends it empty", () => {
    const narrowed = { ...before, conditions: { filters: [{ field: "sys:office", op: "eq" as const, value: "o1" }], excludeUserIds: ["u1"] } };
    const forgets = { trigger: before.trigger, steps: before.steps } as AutomationDefinition;
    expect(completed(forgets, narrowed).conditions).toEqual(narrowed.conditions);
    expect(draftChanges(narrowed, completed({ ...forgets, conditions: { filters: [], excludeUserIds: [] } }, narrowed))).toEqual([{ kind: "whoItRunsFor" }]);
  });

  it("names what starts it, a late start among that, and who it runs for", () => {
    expect(draftChanges(before, { ...before, trigger: { type: "EVENT", event: "TIME_OFF_APPROVED" } })).toEqual([{ kind: "trigger" }]);
    expect(draftChanges(before, { ...before, latePolicy: "SKIP" })).toEqual([{ kind: "trigger" }]);
    expect(draftChanges(before, { ...before, conditions: { filters: [], excludeUserIds: ["u1"] } })).toEqual([{ kind: "whoItRunsFor" }]);
  });

  it("counts steps, and takes another order of the same ones for a change", () => {
    expect(draftChanges(before, { ...before, steps: [before.steps[0], { ...before.steps[1], text: "Hello" }, newStep("s3", "NOTIFY")] })).toEqual([{ kind: "changed", count: 2 }]);
    expect(draftChanges(before, { ...before, steps: [...before.steps].reverse() })).toEqual([{ kind: "changed", count: 1 }]);
  });
});
