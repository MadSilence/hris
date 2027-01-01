import type { VersionChange } from "@/components/modules/automations/runs/versionSummary";
import { emptyDefinition } from "@/components/modules/automations/model/tree";
import type { AutomationDefinition } from "@/models/automations";

/** One text for values that mean the same: an answer leaves out what the server sends as null or as an empty list. */
const meaning = (value: unknown): string =>
  JSON.stringify(value, (_key, held: unknown) => {
    if (held === null || (Array.isArray(held) && held.length === 0)) return undefined;
    if (typeof held !== "object" || Array.isArray(held)) return held;
    return Object.fromEntries(Object.entries(held).sort(([a], [b]) => (a < b ? -1 : 1)));
  }) ?? "";

const late = ({ latePolicy, lateWindowDays }: AutomationDefinition) => [latePolicy ?? "RUN_LATE", lateWindowDays ?? "ANY"];

const stepsChanged = (before: AutomationDefinition, after: AutomationDefinition): number => {
  const old = new Map(before.steps.map((step) => [step.id, meaning(step)]));
  const counted = after.steps.filter((step) => old.get(step.id) !== meaning(step)).length + Math.max(0, before.steps.length - after.steps.length);
  // The same steps in another order.
  return counted || (meaning(before.steps) === meaning(after.steps) ? 0 : 1);
};

/** An answer with the parts it left out put in, so the editor never holds a definition without its conditions. */
export const completed = (answer: AutomationDefinition): AutomationDefinition => {
  const empty = emptyDefinition();
  return { ...answer, trigger: answer.trigger ?? null, conditions: { ...empty.conditions, ...answer.conditions } };
};

/** What an answer changes in the flow; nothing when it holds the same flow. */
export const draftChanges = (before: AutomationDefinition, after: AutomationDefinition): VersionChange[] => {
  const steps = stepsChanged(before, after);
  return [
    ...(meaning([before.trigger, late(before)]) === meaning([after.trigger, late(after)]) ? [] : [{ kind: "trigger" } as const]),
    ...(meaning(before.conditions) === meaning(after.conditions) ? [] : [{ kind: "whoItRunsFor" } as const]),
    ...(steps > 0 ? [{ kind: "changed", count: steps } as const] : []),
  ];
};
