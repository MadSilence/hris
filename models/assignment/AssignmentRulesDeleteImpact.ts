/** What deleting a leave policy takes from the assignment engine and the flows. */
export type AssignmentRulesDeleteImpact = {
  /** Assignment rules that handed it out; removed with it. */
  assignmentRuleCount: number;
  /** Live flows whose steps act on it; paused with the delete. */
  automations: string[];
};
