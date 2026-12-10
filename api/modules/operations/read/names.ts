import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import { NOT_VISIBLE } from "../operation";
import { healthDataAllowed, WITHHELD } from "../healthScope";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";

/**
 * Policy names beside policy ids, so a model never repeats an id to a person. Reading the catalogue is a right of
 * its own; a reader without it gets {@link NOT_VISIBLE}, not a missing name.
 */
export const policyNames = async (): Promise<(id: string) => string> => {
  try {
    const policies = await hrisTimeOffPoliciesService.list();
    const health = healthDataAllowed();
    const byId = new Map(
      policies.map((p) => [p.id, !health && p.leaveTypeCategory === LeaveTypeCategory.Sick ? WITHHELD : p.name]),
    );
    return (id) => byId.get(id) ?? NOT_VISIBLE;
  } catch {
    return () => NOT_VISIBLE;
  }
};
