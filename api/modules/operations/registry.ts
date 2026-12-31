import { UnauthorizedError } from "@/components/clients/exceptions";
import { toActionError } from "@/lib/errors/withActionError";
import type { Door, Operation, OperationError } from "./operation";
import {
  checkTimeOff,
  explainChange,
  getAutomationCatalog,
  getPerson,
  getScheduledChanges,
  listScheduledChanges,
  getTeamStaffing,
  getTimeOffBalances,
  listAutomationRuns,
  listExpiringDocuments,
  listDocumentsToSign,
  listWaitingOnMe,
  getOnboardingStatus,
  searchHub,
  readHubPage,
  listMyTasks,
  listOrgUnits,
  listPublicHolidays,
  listReportFields,
  listPeopleFields,
  listPersonDocuments,
  listPersonReviews,
  listForms,
  listFormSendings,
  getFormAnswers,
  listRequestsAwaitingMe,
  listTimeOffPolicies,
  listTimeOffRequests,
  listWhosOut,
  getRole,
  getPersonAccess,
  getPersonDuties,
  getFilesRetention,
  listTrash,
  whoMayAccess,
  explainPersonAccess,
  readHelpArticle,
  runReport,
  searchHelp,
  searchPeople,
  getAttendance,
  listMissingHours,
  getMyPay,
  getReviewCycleStatus,
  searchActivity,
} from "./read";
import {
  draftAgent,
  draftAutomation,
  draftForm,
  draftTemplate,
  draftDocumentTemplate,
  editDocumentTemplate,
  proposeAssignment,
  proposeHolidayCalendars,
  proposeRoleChange,
  proposeRoleAccess,
  proposeJobs,
  proposeHandOver,
  proposeAttendanceEntry,
  proposeProfileUpdate,
  proposeReport,
  proposeTask,
  proposeTaskChange,
  proposeProcessStart,
  proposeTimeOffDecision,
  proposeTimeOffRequest,
  draftHubPage,
  draftHubPost,
  draftTimeOffPolicy,
  draftRole,
} from "./propose";
import { validateArgs } from "./validate";

/**
 * Every operation, in one list. `registry.test.ts` snapshots it, so a changed name,
 * description or schema is a reviewed change: a client — a model — reads these words.
 */
export const OPERATIONS: readonly Operation[] = [
  listPeopleFields,
  searchPeople,
  getPerson,
  getTimeOffBalances,
  listTimeOffRequests,
  listWhosOut,
  getTeamStaffing,
  listRequestsAwaitingMe,
  checkTimeOff,
  getAttendance,
  listMissingHours,
  getMyPay,
  listOrgUnits,
  listTimeOffPolicies,
  getRole,
  getPersonAccess,
  whoMayAccess,
  explainPersonAccess,
  getPersonDuties,
  getFilesRetention,
  listTrash,
  getScheduledChanges,
  listScheduledChanges,
  listPersonDocuments,
  listExpiringDocuments,
  listDocumentsToSign,
  listPersonReviews,
  getReviewCycleStatus,
  listForms,
  listFormSendings,
  getFormAnswers,
  listMyTasks,
  listWaitingOnMe,
  getOnboardingStatus,
  searchHub,
  readHubPage,
  listPublicHolidays,
  getAutomationCatalog,
  listAutomationRuns,
  listReportFields,
  runReport,
  explainChange,
  searchActivity,
  searchHelp,
  readHelpArticle,
  draftAutomation,
  draftAgent,
  draftForm,
  draftTemplate,
  draftDocumentTemplate,
  editDocumentTemplate,
  draftHubPost,
  draftHubPage,
  draftTimeOffPolicy,
  draftRole,
  proposeTimeOffRequest,
  proposeTimeOffDecision,
  proposeProfileUpdate,
  proposeAssignment,
  proposeHolidayCalendars,
  proposeRoleChange,
  proposeRoleAccess,
  proposeJobs,
  proposeHandOver,
  proposeAttendanceEntry,
  proposeReport,
  proposeTask,
  proposeTaskChange,
  proposeProcessStart,
] as readonly Operation[];

export const operationsFor = (door: Door): readonly Operation[] => OPERATIONS.filter((o) => o.doors.includes(door));

/**
 * Runs one operation through one door: unknown and malformed calls are refused before any service is called, and a
 * refusal from Java comes back as a result carrying the dictionary's sentence, not as a thrown error — the reader is a
 * model, and it should say the refusal aloud.
 */
export const runOperation = async (door: Door, name: string, args: unknown): Promise<unknown | OperationError> => {
  const op = operationsFor(door).find((o) => o.name === name);
  if (!op) return { error: { code: "UNKNOWN_OPERATION", message: `There is no operation "${name}".` } };
  const problem = validateArgs(op.inputSchema, args);
  if (problem) return { error: { code: "INVALID_ARGUMENTS", message: problem } };
  try {
    return await op.handler((args ?? {}) as Record<string, unknown>);
  } catch (error) {
    // A token that stopped working is the door's to answer (401, so the client refreshes), not the operation's.
    if (error instanceof UnauthorizedError) throw error;
    const result = await toActionError(error, `operation ${name}`);
    return { error: { code: result.code, message: result.errorMessage ?? "Something went wrong." } };
  }
};

export const isOperationError = (value: unknown): value is OperationError =>
  typeof value === "object" && value !== null && "error" in value;
