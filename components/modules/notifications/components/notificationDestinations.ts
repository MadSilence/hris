import { HELD_ACTION_KINDS, type HeldActionKind } from "@/api/modules/heldActions/dto";
import { belowLimitHref } from "@/components/modules/calendar/lib/calendarUrlState";
import { requestOnHome } from "@/components/modules/timeOff/lib/requestLink";
import { postHref } from "@/lib/navigation/postLink";
import type { Notification } from "@/models/notifications";

/** What an event carries. */
export type Params = Record<string, unknown>;

export const str = (v: unknown): string => (v == null ? "" : String(v));

const ownTimeOff = (userId: unknown): string | null =>
  str(userId) ? `/organization/people/${str(userId)}/time-off` : null;

/**
 * A notification about one request opens that request in full: Home with it open — the inbox opens it over
 * itself instead — and the person's time off when the notification carries no request.
 */
const theRequest = (n: Notification, p: Params, userId: unknown): string | null => {
  const requestId = n.targetType === "TIME_OFF_REQUEST" ? str(n.targetId) : str(p.requestId);
  return requestId ? requestOnHome(requestId) : ownTimeOff(userId);
};

const ownProfile = (userId: unknown): string | null =>
  str(userId) ? `/organization/people/${str(userId)}/personal` : null;

const ownDocuments = (userId: unknown): string | null =>
  str(userId) ? `/organization/people/${str(userId)}/documents` : null;

const thePerson = (userId: unknown): string | null => (str(userId) ? `/organization/people/${str(userId)}` : null);

/** A page of the thing the notification is about, or the reader's own reviews where it names none. */
const theReview = (page: "write" | "packets" | "nominations", n: Notification): string =>
  n.targetId ? `/reviews/${page}/${str(n.targetId)}` : "/reviews/me";

/** An automation in the editor (`/automations/<id>`), with a run's window open when there is one. */
const automationHref = (ruleId: unknown, runId?: unknown): string | null => {
  if (!str(ruleId)) return null;
  return str(runId) ? `/automations/${str(ruleId)}?run=${encodeURIComponent(str(runId))}` : `/automations/${str(ruleId)}`;
};

/** The kinds a held answer can be; anything else is an answer with no place to mend it. */
export const isHeldKind = (kind: string): kind is HeldActionKind => (HELD_ACTION_KINDS as readonly string[]).includes(kind);

/** Where a held answer that failed is mended: the request, the tasks, the page's place in the handbook. */
const HELD_TARGET_HREF: Record<HeldActionKind, (targetId: string) => string | null> = {
  TIME_OFF_APPROVE: requestOnHome,
  TIME_OFF_CANCELLATION_CONFIRM: requestOnHome,
  TIME_OFF_APPROVE_ANYWAY: requestOnHome,
  TIME_OFF_REQUEST_CANCEL: requestOnHome,
  HUB_POST_PUBLISH: () => "/hub/manage/posts",
  HUB_POST_UNPUBLISH: () => "/hub/manage/posts",
  DOCUMENT_REQUEST: (id) => `/organization/people/${id}/documents`,
  PROFILE_DETAILS_REQUEST: (id) => `/organization/people/${id}/personal`,
  PROFILE_CHANGE_APPROVE: (id) => `/organization/people/${id}/personal`,
  REPORT_UNSHARE: (id) => `/reports/${id}`,
  AUTOMATION_TURN_ON: (id) => `/automations/${id}`,
  AUTOMATION_TURN_OFF: (id) => `/automations/${id}`,
  SIGNING_REMIND: () => "/documents",
  HOLIDAY_CALENDAR_REMOVE: () => "/settings/time/public-holidays",
  HOLIDAY_CALENDAR_PICK: () => "/settings/time/public-holidays",
  AUTOMATION_APPROVAL_APPROVE: () => "/tasks",
  TASK_COMPLETE: () => "/tasks",
  TASK_CANCEL: () => null,
  HUB_PAGE_UNPUBLISH: () => "/hub/manage/pages",
  HUB_PAGE_PUBLISH: (id) => `/hub/manage/pages/${id}/edit`,
  HUB_REMIND: (id) => `/hub/manage/pages/${id}/agreed`,
  USER_MANAGER_CHANGE: (id) => `/organization/chart?person=${encodeURIComponent(id)}`,
  ATTENDANCE_REMIND: () => "/attendance",
  ATTENDANCE_ENTRY_DELETE: () => null,
  ATTENDANCE_DAYS_REPLACE: () => null,
  FORM_SEND: (id) => `/forms/${id}`,
  FORM_REMIND: (id) => `/forms/sent/${id}`,
  // A policy's own page needs its leave type too, which the notice does not carry.
  TIME_OFF_POLICY_ARCHIVE: () => "/settings/time/leave-type",
  FORM_ARCHIVE: (id) => `/forms/${id}`,
  PROCESS_TEMPLATE_ARCHIVE: (id) => `/processes/templates/${id}`,
  REVIEW_FORM_ARCHIVE: (id) => `/reviews/forms/${id}`,
  AUTOMATION_ARCHIVE: (id) => `/automations/${id}`,
  DOCUMENT_TEMPLATE_ARCHIVE: (id) => `/settings/people/document-templates/${id}`,
  ROLE_TAKE: (id) => `/organization/people/${id}`,
  OFFICE_UNARCHIVE: (id) => `/settings/general/offices/${id}`,
  LEGAL_ENTITY_UNARCHIVE: (id) => `/settings/general/legal-entities/${id}`,
  DEPARTMENT_UNARCHIVE: (id) => `/settings/general/departments/${id}`,
  TEAM_UNARCHIVE: (id) => `/settings/general/teams/${id}`,
  JOB_ROLE_UNARCHIVE: (id) => `/settings/general/job-catalog/${id}`,
  TEST_ITEMS_DELETE: () => "/inbox",
  JOB_FAMILY_UNARCHIVE: () => "/settings/general/job-catalog",
  ROLE_UNARCHIVE: (id) => `/settings/general/roles/${id}`,
  FORM_UNARCHIVE: (id) => `/forms/${id}`,
  PROCESS_TEMPLATE_UNARCHIVE: (id) => `/processes/templates/${id}`,
  AUTOMATION_UNARCHIVE: (id) => `/automations/${id}`,
  DOCUMENT_TEMPLATE_UNARCHIVE: (id) => `/settings/people/document-templates/${id}`,
  REVIEW_FORM_UNARCHIVE: (id) => `/reviews/forms/${id}`,
  TASK_DELETE: () => "/tasks",
  PEOPLE_VIEW_DELETE: () => "/organization/people",
  CALENDAR_VIEW_DELETE: () => "/calendar",
  ATTENDANCE_VIEW_DELETE: () => "/attendance",
};

const heldTargetHref = (kind: string, targetId: string): string | null =>
  targetId && isHeldKind(kind) ? HELD_TARGET_HREF[kind](targetId) : null;

/**
 * Where a notification leads, for the inbox and for an email's button alike; null for one with no page of its own,
 * which is drawn as a line that does not open.
 */
export const destinationOf = (n: Notification): string | null => {
  const p: Params = n.params ?? {};
  switch (n.type) {
    case "PUBLIC_HOLIDAYS_CHANGED":
      // The calendar reads the change back from the notification to ring its days.
      return str(p.calendarId) ? `/settings/time/public-holidays/${str(p.calendarId)}?change=${n.id}` : null;
    // Opens the request itself, where Approve and Decline are, rather than the person's time-off tab,
    // which an approver without a role over them may not be able to open.
    case "TIMEOFF_APPROVAL_REQUESTED":
      return n.targetType === "TIME_OFF_REQUEST" && str(n.targetId) ? requestOnHome(str(n.targetId)) : ownTimeOff(p.requesterId);
    case "TIMEOFF_REQUEST_UNANSWERED":
    case "TIMEOFF_LEAVE_RECORDED":
    case "TIMEOFF_DECIDED_OVER_YOU":
    case "TIMEOFF_CANCELLATION_REQUESTED":
    case "TIMEOFF_REQUEST_CANCELLED":
    case "TIMEOFF_REQUEST_APPROVED":
    case "TIMEOFF_REQUEST_REJECTED":
    case "TIMEOFF_CANCELLATION_APPROVED":
    case "TIMEOFF_CANCELLATION_DECLINED":
    case "TIMEOFF_LEAVE_FILED_FOR_YOU":
    case "TIMEOFF_LEAVE_CHANGED":
    case "TIMEOFF_LEAVE_CANCELLED":
      return theRequest(n, p, p.requesterId);
    case "TIMEOFF_REQUEST_REPRICED":
      return n.targetType === "TIME_OFF_REQUEST" ? theRequest(n, p, p.userId) : ownTimeOff(p.userId);
    case "TIMEOFF_POLICY_ASSIGNED":
    case "TIMEOFF_POLICY_ENDED":
    case "TIMEOFF_BALANCE_ADJUSTED":
    case "TIMEOFF_CARRYOVER_EXPIRING":
      return ownTimeOff(p.userId);
    case "TIMEOFF_POLICY_CHANGE_FAILED":
      return str(p.policyId) && str(p.leaveTypeId)
        ? `/settings/time/leave-type/${str(p.leaveTypeId)}/policies/${str(p.policyId)}`
        : null;
    case "TIMEOFF_REQUESTS_NOW_SHORT":
      return str(p.policyId) ? belowLimitHref(str(p.policyId)) : null;
    // An app connected to the reader's account is ended in their sessions.
    case "TIMEOFF_APPROVALS_DELEGATED":
    case "OUTSIDE_CLIENT_CONNECTED":
      return "/preferences";
    case "MANAGER_CHANGED":
    case "ORG_UNIT_ASSIGNED":
    case "ORG_UNIT_UNASSIGNED":
    case "POSITION_CHANGED":
    // The password reset that lifts a lock is in the profile's own menu.
    case "ACCOUNT_LOCKED":
      return ownProfile(p.userId);
    case "PROFILE_CHANGE_ANSWERED":
    case "PROFILE_FINISHED":
      return ownProfile(n.targetId);
    case "DOCUMENT_ADDED_TO_FILE":
    case "DOCUMENT_EXPIRING_SOON":
    case "DOCUMENT_EXPIRED":
    case "DOCUMENT_REQUEST_FULFILLED":
    case "DOCUMENT_SIGNATURE_COMPLETED":
    case "DOCUMENT_SIGNATURE_DECLINED":
    case "DOCUMENT_SIGNATURE_EXPIRED":
    case "DOCUMENT_SIGNER_UNAVAILABLE":
    case "DOCUMENT_SIGNATURE_CANCELLED":
      return ownDocuments(p.userId);
    case "DOCUMENT_SIGNATURE_REQUESTED":
      return str(p.envelopeId) ? `/documents/sign/${str(p.envelopeId)}` : ownDocuments(p.userId);
    // Opens the form to fill in; a closed or answered one says so there.
    case "FORM_SENT":
    case "FORM_REMINDED":
      return str(p.recipientId) ? `/forms/answer/${str(p.recipientId)}` : "/tasks";
    case "DOCUMENT_REQUESTED":
    case "LIFECYCLE_TASK_DUE":
    case "LIFECYCLE_TASKS_ASSIGNED":
    case "AUTOMATION_TASK_ASSIGNED":
    case "AUTOMATION_APPROVAL_REMINDER":
    case "HOME_ADDRESS_ASKED":
    case "TASK_ASSIGNED":
    case "TASK_DUE_MOVED":
    case "TASKS_HANDED_OVER":
    case "PERSON_NOTE_TASK_ASSIGNED":
      return "/tasks";
    case "LIFECYCLE_TASK_OVERDUE":
      return str(p.processId) ? `/processes/${str(p.processId)}` : "/tasks";
    case "LIFECYCLE_PROCESS_STEP_FAILED":
    case "LIFECYCLE_PROCESS_COMPLETED":
      return str(p.processId) ? `/processes/${str(p.processId)}` : null;
    case "LIFECYCLE_PROCESSES_YOURS":
      return "/processes";
    // A message naming a signed document opens that person's documents.
    case "AUTOMATION_MESSAGE":
      return ownDocuments(p.documentUserId) ?? ownProfile(p.personId);
    case "AUTOMATION_RUN_FAILED":
    case "AUTOMATION_WAIT_TIMED_OUT":
      return automationHref(p.automationRuleId, p.runId);
    case "AUTOMATION_RULE_PAUSED":
      return automationHref(p.automationRuleId);
    case "INVITATION_FAILED":
    case "DATED_ROLE_FAILED":
    case "TEAM_MEMBER_JOINING":
    case "TEAM_MEMBER_LEAVING":
      return thePerson(p.userId);
    case "TEAM_MEMBERS_MOVED":
    case "HUB_AGREEMENT_MISSED":
      return thePerson(p.userId) ?? "/organization/people";
    case "SECURITY_CHANGED":
      return ownProfile(p.userId) ?? "/settings/tech/login-and-sso";
    case "TRIAL_EXTENDED":
      return "/settings/admin/subscription";
    // The settings both are about have no screen yet.
    case "ASSISTANT_BUDGET_LOW":
    case "INTEGRATION_FAILING":
      return null;
    // A review's own page is the reviewer's; a cycle's is its runner's.
    case "REVIEW_CYCLE_LAUNCHED":
    case "REVIEW_SELF_SUBMITTED":
      return "/reviews/me";
    case "REVIEW_ASSIGNED":
    case "REVIEW_DUE_SOON":
    case "REVIEW_DUE":
    case "REVIEW_REMINDER":
    case "REVIEW_SENT_BACK":
      return theReview("write", n);
    case "REVIEW_OVERDUE":
    case "REVIEW_DECLINED":
      return str(p.cycleId) ? `/reviews/cycles/${str(p.cycleId)}` : "/reviews";
    case "REVIEW_SHARED":
    case "REVIEW_AMENDED":
    case "REVIEW_ACKNOWLEDGED":
    case "REVIEW_TO_APPROVE":
    case "REVIEW_APPROVED":
      return theReview("packets", n);
    case "REVIEW_PEERS_TO_APPROVE":
    case "REVIEW_PEERS_APPROVED":
      return theReview("nominations", n);
    case "HUB_AGREEMENT_REQUESTED":
    case "HUB_AGREEMENT_DUE_SOON":
    case "HUB_AGREEMENT_REMINDED":
      return str(p.pageId) ? `/hub/handbook/${str(p.pageId)}` : "/hub/to-agree";
    case "HUB_POST_PUBLISHED":
      return str(p.postId) ? postHref(str(p.postId)) : "/hub/news";
    case "PERSON_NOTE_MENTIONED":
      return str(p.personId) && str(p.noteId) ? `/organization/people/${str(p.personId)}/notes?note=${str(p.noteId)}` : "/inbox";
    case "ATTENDANCE_HOURS_REMINDED": {
      const days = Array.isArray(p.days) ? p.days.map(String) : [];
      const query = new URLSearchParams({ ...(days[0] ? { day: days[0] } : {}), log: "1" }).toString();
      return str(p.userId) ? `/organization/people/${str(p.userId)}/attendance?${query}` : "/";
    }
    // Only a report is shared now: saved People views are their owner's alone.
    case "SHARED_WITH_YOU": {
      const reportId = str(n.targetId) || str(p.objectId);
      return reportId ? `/reports/${reportId}` : null;
    }
    case "HELD_ACTION_FAILED":
      return heldTargetHref(str(p.kind), str(n.targetId) || str(p.targetId));
    default:
      return null;
  }
};
