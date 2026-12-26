/** What deleting a leave policy takes from the assignment engine. */
export type AssignmentRulesDeleteImpact = {
  /** Assignment rules that handed it out; removed with it. */
  assignmentRuleCount: number;
};
