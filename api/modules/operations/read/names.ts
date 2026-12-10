import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import { NOT_VISIBLE } from "../operation";
import { healthDataAllowed, WITHHELD } from "../healthScope";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";

/** A policy's name by its id, and its colour for the dot beside the name. */
export type PolicyNames = ((id: string) => string) & { color: (id: string) => string | null };

/**
 * Policy names beside policy ids, so a model never repeats an id to a person. Reading the catalogue is a right of
 * its own; a reader without it gets {@link NOT_VISIBLE}, not a missing name. A withheld policy keeps no colour either:
 * a colour can name it as well as its name.
 */
export const policyNames = async (): Promise<PolicyNames> => {
  try {
    const policies = await hrisTimeOffPoliciesService.list();
    const health = healthDataAllowed();
    const withheld = (p: (typeof policies)[number]) => !health && p.leaveTypeCategory === LeaveTypeCategory.Sick;
    const byId = new Map(policies.map((p) => [p.id, withheld(p) ? WITHHELD : p.name]));
    const colours = new Map(policies.map((p) => [p.id, withheld(p) ? null : (p.color ?? null)]));
    return Object.assign((id: string) => byId.get(id) ?? NOT_VISIBLE, { color: (id: string) => colours.get(id) ?? null });
  } catch {
    return Object.assign(() => NOT_VISIBLE, { color: () => null });
  }
};
