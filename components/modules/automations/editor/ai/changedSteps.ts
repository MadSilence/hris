import type { AutomationDefinition } from "@/models/automations";

/** Steps that differ from the definition before, so the window can say how much changed. */
export const changedSteps = (before: AutomationDefinition, after: AutomationDefinition): number => {
  const old = new Map(before.steps.map((s) => [s.id, JSON.stringify(s)]));
  return after.steps.filter((s) => old.get(s.id) !== JSON.stringify(s)).length + Math.max(0, before.steps.length - after.steps.length);
};
