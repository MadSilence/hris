import type { PausedRule } from "@/models/archive";

/**
 * What deleting or archiving a role would cost. Nobody is told afterwards, so the confirmation names them. `peopleLosingLastRole` is the number that matters: those people
 * would be left with the default role only, i.e. unable to work.
 */
export type RoleDeleteImpactDTO = {
  roleName: string;
  peopleCount: number;
  peopleLosingLastRole: number;
  /** Assignment rules that handed it out; removed with it. */
  assignmentRuleCount: number;
  /** Live flows whose steps give or take it; paused with the delete. */
  automations: string[];
  /** The first holders by name; `peopleCount` is all of them. */
  holders: string[];
  /** Leave policies asking this role when nobody in their chain can answer. */
  leavePolicies: string[];
};

export type RoleRestoreImpactDTO = {
  roleName: string;
  pausedRules: PausedRule[];
};
