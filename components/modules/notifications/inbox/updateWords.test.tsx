import { render } from "@testing-library/react";
import { createTranslator } from "use-intl/core";
import messages from "@/messages/en/notifications.json";
import type { Notification } from "@/models/notifications";
import type { NotificationsTranslator } from "@/components/modules/notifications/components/notificationPresenter";
import { updateWords } from "./updateWords";

const t = createTranslator({ locale: "en", messages: { notifications: messages }, namespace: "notifications" }) as unknown as NotificationsTranslator;
const line = (type: string, params: Record<string, unknown>, over: Partial<Notification> = {}) => {
  const words = updateWords(
    { id: "n", type, category: "SYSTEM", params, targetType: null, targetId: null, sourceType: null, sourceId: null, createdAt: "2026-12-30T10:00:00Z", outcome: null, ...over },
    t,
    "en",
  );
  const { container } = render(<>{words.title}</>);
  return { title: container.textContent, bold: container.querySelector("b")?.textContent, detail: words.detail };
};

/** Every type the server sends. */
const REGISTERED_TYPES = [
  "PROFILE_CHANGE_ANSWERED",
  "PROFILE_FINISHED",
  "ATTENDANCE_HOURS_REMINDED",
  "TIMEOFF_APPROVAL_REQUESTED",
  "TIMEOFF_REQUEST_APPROVED",
  "TIMEOFF_REQUEST_REJECTED",
  "TIMEOFF_CANCELLATION_APPROVED",
  "TIMEOFF_CANCELLATION_DECLINED",
  "TIMEOFF_LEAVE_CANCELLED",
  "TIMEOFF_LEAVE_FILED_FOR_YOU",
  "TIMEOFF_LEAVE_CHANGED",
  "TIMEOFF_REQUESTS_NOW_SHORT",
  "TIMEOFF_CANCELLATION_REQUESTED",
  "TIMEOFF_REQUEST_CANCELLED",
  "TIMEOFF_POLICY_ASSIGNED",
  "TIMEOFF_POLICY_ENDED",
  "TIMEOFF_BALANCE_ADJUSTED",
  "TIMEOFF_REQUEST_REPRICED",
  "TIMEOFF_REQUEST_UNANSWERED",
  "TIMEOFF_LEAVE_RECORDED",
  "TIMEOFF_DECIDED_OVER_YOU",
  "TIMEOFF_APPROVALS_DELEGATED",
  "MANAGER_CHANGED",
  "TEAM_MEMBERS_MOVED",
  "ORG_UNIT_ASSIGNED",
  "ORG_UNIT_UNASSIGNED",
  "POSITION_CHANGED",
  "LIFECYCLE_PROCESS_STEP_FAILED",
  "LIFECYCLE_TASKS_ASSIGNED",
  "LIFECYCLE_TASK_DUE",
  "LIFECYCLE_TASK_OVERDUE",
  "INVITATION_FAILED",
  "TIMEOFF_POLICY_CHANGE_FAILED",
  "DATED_ROLE_FAILED",
  "ACCOUNT_LOCKED",
  "DOCUMENT_ADDED_TO_FILE",
  "DOCUMENT_EXPIRING_SOON",
  "DOCUMENT_EXPIRED",
  "DOCUMENT_REQUESTED",
  "DOCUMENT_REQUEST_FULFILLED",
  "DOCUMENT_SIGNATURE_REQUESTED",
  "DOCUMENT_SIGNATURE_COMPLETED",
  "DOCUMENT_SIGNATURE_DECLINED",
  "DOCUMENT_SIGNATURE_EXPIRED",
  "DOCUMENT_SIGNER_UNAVAILABLE",
  "DOCUMENT_SIGNATURE_CANCELLED",
  "AUTOMATION_MESSAGE",
  "AUTOMATION_TASK_ASSIGNED",
  "AUTOMATION_RUN_FAILED",
  "AUTOMATION_RULE_PAUSED",
  "AUTOMATION_WAIT_TIMED_OUT",
  "AUTOMATION_APPROVAL_REMINDER",
  "REVIEW_CYCLE_LAUNCHED",
  "REVIEW_ASSIGNED",
  "REVIEW_DUE",
  "REVIEW_REMINDER",
  "REVIEW_OVERDUE",
  "REVIEW_DECLINED",
  "REVIEW_SELF_SUBMITTED",
  "REVIEW_SHARED",
  "REVIEW_ACKNOWLEDGED",
  "REVIEW_DUE_SOON",
  "REVIEW_AMENDED",
  "REVIEW_PEERS_TO_APPROVE",
  "REVIEW_PEERS_APPROVED",
  "REVIEW_TO_APPROVE",
  "REVIEW_APPROVED",
  "REVIEW_SENT_BACK",
  "HUB_AGREEMENT_REQUESTED",
  "HUB_AGREEMENT_DUE_SOON",
  "HUB_AGREEMENT_REMINDED",
  "HUB_AGREEMENT_MISSED",
  "HUB_POST_PUBLISHED",
  "HELD_ACTION_FAILED",
  "PERSON_NOTE_MENTIONED",
  "PERSON_NOTE_TASK_ASSIGNED",
  "TASK_ASSIGNED",
  "TASK_DUE_MOVED",
  "TASKS_HANDED_OVER",
  "LIFECYCLE_PROCESSES_YOURS",
  "HOME_ADDRESS_ASKED",
  "ASSISTANT_BUDGET_LOW",
  "INTEGRATION_FAILING",
  "OUTSIDE_CLIENT_CONNECTED",
  "SECURITY_CHANGED",
  "TIMEOFF_CARRYOVER_EXPIRING",
  "FORM_REMINDED",
  "FORM_SENT",
  "LIFECYCLE_PROCESS_COMPLETED",
  "PUBLIC_HOLIDAYS_CHANGED",
  "SHARED_WITH_YOU",
  "TEAM_MEMBER_JOINING",
  "TEAM_MEMBER_LEAVING",
  "TRIAL_EXTENDED",
];

describe("an update as one line", () => {
  it.each([
    ["TIMEOFF_REQUEST_APPROVED", { actorName: "Priya Shah" }, "Priya Shah approved your time off", "Priya Shah"],
    ["HUB_POST_PUBLISHED", { authorName: "Ann Lee", postTitle: "New office" }, "Ann Lee posted in Company news", "Ann Lee"],
    ["MANAGER_CHANGED", { managerName: "Ann Lee" }, "Ann Lee is now your manager", "Ann Lee"],
    ["DOCUMENT_SIGNATURE_COMPLETED", { title: "NDA", signerCount: 2 }, "Everyone signed NDA", "Everyone signed"],
    ["REVIEW_SHARED", { cycleName: "2026" }, "A review was shared with you", "A review"],
    ["AUTOMATION_RULE_PAUSED", { ruleName: "New hire", reason: "OWNER_LEFT" }, "New hire flow was paused", "New hire"],
    ["PROFILE_FINISHED", {}, "You finished your profile", "You finished your profile"],
  ])("%s", (type, params, title, bold) => {
    expect(line(type, params)).toMatchObject({ title, bold });
  });

  it.each(REGISTERED_TYPES)("%s has words of its own, not its code", (type) => {
    const { title } = line(type, {});
    expect(title?.trim()).toBeTruthy();
    // An unknown type is its code with every word capitalised.
    expect(title).not.toBe(type.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()));
  });

  it("names the year of a date in another year, without its weekday", () => {
    jest.useFakeTimers().setSystemTime(new Date("2026-11-19T09:00:00"));
    expect(line("TIMEOFF_CARRYOVER_EXPIRING", { amount: "2", expiresOn: "2027-03-31" }).detail).toBe("Use them by 31 Mar 2027");
    jest.useRealTimers();
  });

  it("says the days that expire in one sentence, one and many", () => {
    const expiring = (amount: number) => line("TIMEOFF_CARRYOVER_EXPIRING", { amount, unit: "DAYS", policyName: "Vacation", expiresOn: "2027-01-31" });
    expect(expiring(3).title).toBe("3 days of Vacation expire soon");
    expect(expiring(1).title).toBe("1 day of Vacation expires soon");
    expect(expiring(3).detail).toMatch(/^Use them by /);
  });

  it("falls back to the notification's own title where a name is missing, on one line", () => {
    const words = line("MANAGER_CHANGED", {});
    expect(words.title).not.toBe("");
    expect(words.detail).not.toContain("\n");
  });

  it("takes the mark off a test's title: the tag says it", () => {
    expect(line("TASK_ASSIGNED", { taskTitle: "Order a laptop", testItemId: "t" }).title).not.toContain("[Test]");
  });
});
