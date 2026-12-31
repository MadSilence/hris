import type * as read from "./read";
import type { OperationError } from "./operation";

type Answer<O extends { handler: (...args: never[]) => Promise<unknown> }> = Exclude<Awaited<ReturnType<O["handler"]>>, OperationError>;

/** What the operations a drawing reads answer with, by name: renaming a field stops the compiler, not a block. */
export type OperationAnswers = {
  search_people: Answer<typeof read.searchPeople>;
  get_person: Answer<typeof read.getPerson>;
  list_time_off_requests: Answer<typeof read.listTimeOffRequests>;
  list_whos_out: Answer<typeof read.listWhosOut>;
  list_requests_awaiting_me: Answer<typeof read.listRequestsAwaitingMe>;
  get_time_off_balances: Answer<typeof read.getTimeOffBalances>;
  list_public_holidays: Answer<typeof read.listPublicHolidays>;
  run_report: Answer<typeof read.runReport>;
  search_help: Answer<typeof read.searchHelp>;
  read_help_article: Answer<typeof read.readHelpArticle>;
  get_scheduled_changes: Answer<typeof read.getScheduledChanges>;
  list_my_tasks: Answer<typeof read.listMyTasks>;
  list_org_units: Answer<typeof read.listOrgUnits>;
  list_expiring_documents: Answer<typeof read.listExpiringDocuments>;
  list_person_documents: Answer<typeof read.listPersonDocuments>;
  list_scheduled_changes: Answer<typeof read.listScheduledChanges>;
  get_team_staffing: Answer<typeof read.getTeamStaffing>;
  list_automation_runs: Answer<typeof read.listAutomationRuns>;
  get_role: Answer<typeof read.getRole>;
  list_person_reviews: Answer<typeof read.listPersonReviews>;
  who_may_access: Answer<typeof read.whoMayAccess>;
  get_person_access: Answer<typeof read.getPersonAccess>;
};
