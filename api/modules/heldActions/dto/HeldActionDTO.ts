/**
 * An answer held on the server until the moment it takes effect.
 * One kind per direct endpoint a screen answers through with Undo; the direct endpoints stay for callers with no Undo.
 *
 * A notice about one that failed is worded for each.
 */
export const HELD_ACTION_KINDS = [
  "TIME_OFF_APPROVE",
  "TIME_OFF_CANCELLATION_CONFIRM",
  "AUTOMATION_APPROVAL_APPROVE",
  "TASK_COMPLETE",
  "TASK_CANCEL",
  "HUB_PAGE_UNPUBLISH",
  "HUB_PAGE_PUBLISH",
  "HUB_REMIND",
  "USER_MANAGER_CHANGE",
  "ATTENDANCE_ENTRY_DELETE",
  "ATTENDANCE_DAYS_REPLACE",
  "ATTENDANCE_REMIND",
  "FORM_SEND",
  "FORM_REMIND",
  "TIME_OFF_POLICY_ARCHIVE",
  "PEOPLE_VIEW_DELETE",
  "CALENDAR_VIEW_DELETE",
  "ATTENDANCE_VIEW_DELETE",
  "HOLIDAY_CALENDAR_REMOVE",
  "HOLIDAY_CALENDAR_PICK",
  "HUB_POST_PUBLISH",
  "HUB_POST_UNPUBLISH",
  "DOCUMENT_REQUEST",
  "REPORT_UNSHARE",
  "AUTOMATION_TURN_ON",
  "AUTOMATION_TURN_OFF",
  "SIGNING_REMIND",
  "TIME_OFF_APPROVE_ANYWAY",
  "TIME_OFF_REQUEST_CANCEL",
  "FORM_ARCHIVE",
  "PROCESS_TEMPLATE_ARCHIVE",
  "REVIEW_FORM_ARCHIVE",
  "AUTOMATION_ARCHIVE",
  "PROFILE_DETAILS_REQUEST",
  "PROFILE_CHANGE_APPROVE",
  "DOCUMENT_TEMPLATE_ARCHIVE",
  "ROLE_TAKE",
  "OFFICE_UNARCHIVE",
  "LEGAL_ENTITY_UNARCHIVE",
  "DEPARTMENT_UNARCHIVE",
  "TEAM_UNARCHIVE",
  "JOB_ROLE_UNARCHIVE",
  "JOB_FAMILY_UNARCHIVE",
  "ROLE_UNARCHIVE",
  "FORM_UNARCHIVE",
  "PROCESS_TEMPLATE_UNARCHIVE",
  "AUTOMATION_UNARCHIVE",
  "DOCUMENT_TEMPLATE_UNARCHIVE",
  "REVIEW_FORM_UNARCHIVE",
  "TASK_DELETE",
  "TEST_ITEMS_DELETE",
] as const;

export type HeldActionKind = (typeof HELD_ACTION_KINDS)[number];

/**
 * `POST /held-actions`. `targetId` is the id the direct endpoint takes in its path; `payload` is exactly the body it
 * takes, left out when it takes none.
 */
export type HoldActionRequestDTO = {
  kind: HeldActionKind;
  targetId: string;
  payload?: Record<string, unknown>;
};

/** The hold's answer: what to undo, and the moment the server applies it (an ISO-8601 instant). */
export interface HeldActionDTO {
  id: string;
  executeAt: string;
}
