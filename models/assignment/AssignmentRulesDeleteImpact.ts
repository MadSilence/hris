/** What deleting a team, department, position or leave policy takes from the assignment engine. */
export type AssignmentRulesDeleteImpact = {
  name: string;
  /** Assignment rules that handed it out; removed with it. */
  assignmentRuleCount: number;
};
