import type { ScheduledChange } from "@/models/user/ScheduledChange";
import { healthDataAllowed, WITHHELD } from "../healthScope";
import { NOT_VISIBLE } from "../operation";
import { policyNames } from "./names";

const POLICY_FIELD = "sys:policy";

/**
 * How the changes ahead are said to a model. A planned leave policy names the kind of leave, so its name goes by its
 * category as everywhere else; where the category cannot be read, no name is proved harmless.
 */
export const changeWords = async (changes: readonly ScheduledChange[]) => {
  const checked = !healthDataAllowed() && changes.some((c) => c.fieldId === POLICY_FIELD && c.value);
  const policy = checked ? await policyNames() : null;
  const valueOf = ({ fieldId, value }: ScheduledChange): string | null => {
    if (!value || !policy || fieldId !== POLICY_FIELD) return value?.name ?? null;
    const name = policy(value.id);
    return name === NOT_VISIBLE ? WITHHELD : name;
  };
  return (change: ScheduledChange) => ({
    kind: change.kind,
    what: change.labelKey,
    effectiveAt: change.effectiveAt,
    fieldId: change.fieldId,
    value: valueOf(change),
    scheduledBy: change.scheduledBy?.name ?? null,
  });
};
