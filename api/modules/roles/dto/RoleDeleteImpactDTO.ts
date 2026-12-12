/**
 * What deleting a role would cost. `peopleLosingLastRole` is the number that matters: those people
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
};
