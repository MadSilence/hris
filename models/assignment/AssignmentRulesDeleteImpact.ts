/** What deleting a team, department, position, job family or leave policy takes from the assignment engine and the flows. */
export type AssignmentRulesDeleteImpact = {
  name: string;
  /** Assignment rules that handed it out; removed with it. */
  assignmentRuleCount: number;
  /** Live flows whose steps act on it; paused with the delete. */
  automations: string[];
  /** A team or department with sub-units: the same for the whole branch, which deleting the sub-units too takes. */
  branch: { assignmentRuleCount: number; automations: string[] } | null;
};
