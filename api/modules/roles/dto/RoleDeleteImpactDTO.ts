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
  /** Identity provider groups that give it; they stop once it is deleted. */
  providerGroupCount: number;
  /** The first holders by name; `peopleCount` is all of them. */
  holders: string[];
};

export type RoleRestoreImpactDTO = {
  roleName: string;
  /** Everybody still holding it: they get its access back at once. */
  peopleCount: number;
  /** The first of them by name. */
  holders: string[];
  pausedRules: PausedRule[];
};
