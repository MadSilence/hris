import { SquareLock02Icon } from "@hugeicons/core-free-icons";
import { translatorFor } from "@/test/nextIntl";
import { presentNotification as present, type NotificationsTranslator } from "./notificationPresenter";
import type { Notification } from "@/models/notifications";
import { requestOnHome } from "@/components/modules/timeOff/lib/requestLink";

const t = translatorFor("notifications") as unknown as NotificationsTranslator;
const presentNotification = (n: Notification) => present(n, t);

const notification = (over: Partial<Notification>): Notification => ({
  id: "n1",
  type: "UNKNOWN",
  category: "SYSTEM",
  params: {},
  targetType: null,
  targetId: null,
  sourceType: null,
  sourceId: null,
  seen: false,
  read: false,
  starred: false,
  createdAt: "2026-09-14T10:00:00Z",
  source: null,
  ...over,
});

/** Every type the backend registry sends (`NotificationTypeRegistry`). A type missing here falls back to its code. */
const REGISTERED_TYPES = [
  "ATTENDANCE_HOURS_REMINDED",
  "TIMEOFF_APPROVAL_REQUESTED",
  "TIMEOFF_REQUEST_APPROVED",
  "TIMEOFF_REQUEST_REJECTED",
  "TIMEOFF_CANCELLATION_APPROVED",
  "TIMEOFF_CANCELLATION_DECLINED",
  "TIMEOFF_LEAVE_CANCELLED",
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
  "ROLE_ASSIGNMENT_CREATED",
  "ROLE_ASSIGNMENT_REMOVED",
  "MANAGER_CHANGED",
  "ORG_UNIT_ASSIGNED",
  "ORG_UNIT_UNASSIGNED",
  "POSITION_CHANGED",
  "PUBLIC_HOLIDAY_CALENDAR_SOURCE_DRIFT",
  "PUBLIC_HOLIDAY_CALENDAR_SOURCE_FAILING",
  "LIFECYCLE_PROCESS_STEP_FAILED",
  "LIFECYCLE_TASKS_ASSIGNED",
  "LIFECYCLE_TASK_DUE",
  "LIFECYCLE_TASK_OVERDUE",
  "LIFECYCLE_TASK_COMMENTED",
  "INVITATION_FAILED",
  "TIMEOFF_POLICY_CHANGE_FAILED",
  "DATED_ROLE_FAILED",
  "ROLE_ACCESS_CHANGED",
  "ROLE_HOLDERS_CHANGED",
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
];

describe("presentNotification", () => {
  it("names the field when one field's access changed", () => {
    const view = presentNotification(notification({ type: "ROLE_ACCESS_CHANGED", params: { what: "FIELD_ACCESS", roleName: "Manager", actorName: "Ann", fieldName: "Hire date" } }));
    expect(view.message).toBe("Ann changed the access to Hire date on Manager.");
  });

  it.each(REGISTERED_TYPES)("%s has its own text, not the humanised code", (type) => {
    const view = presentNotification(notification({ type, params: {} }));

    expect(view.title).not.toBe(type.replaceAll("_", " ").toLowerCase());
    expect(view.message).not.toBe("");
  });

  describe("time off, to the requester", () => {
    it("says who approved it and links to their own Time off tab", () => {
      const view = presentNotification(
        notification({
          type: "TIMEOFF_REQUEST_APPROVED",
          params: { requesterId: "u1", policyName: "Annual Leave", startDate: "2026-10-01", endDate: "2026-10-03", actorName: "Ada Lovelace" },
        }),
      );

      expect(view.message).toMatch(/^Your Annual Leave request .+ was approved by Ada Lovelace\.$/);
      expect(view.href).toBe("/organization/people/u1/time-off");
    });

    it("carries the decliner's comment on a line of its own, and opens the request", () => {
      const view = presentNotification(
        notification({
          type: "TIMEOFF_REQUEST_REJECTED",
          targetType: "TIME_OFF_REQUEST",
          targetId: "req-9",
          params: { requesterId: "u1", actorName: "Meryem Alaoui", policyName: "Vacation", startDate: "2026-12-11", endDate: "2026-12-13", comment: "Release week" },
        }),
      );

      expect(view.title).toBe("Meryem Alaoui declined your time off request");
      expect(view.message).toMatch(/^Vacation, .+\nComment: Release week$/);
      expect(view.href).toBe("/dashboard?leaveRequest=req-9");
    });

    it("has no comment line when the decliner wrote none", () => {
      const view = presentNotification(
        notification({ type: "TIMEOFF_REQUEST_REJECTED", params: { requesterId: "u1", policyName: "Vacation", startDate: "2026-12-11" } }),
      );

      expect(view.message).not.toMatch(/Comment/);
    });

    it("says how many days came back when a cancellation is agreed", () => {
      const view = presentNotification(
        notification({ type: "TIMEOFF_CANCELLATION_APPROVED", params: { requesterId: "u1", restoredAmount: "2" } }),
      );

      expect(view.message).toMatch(/2 days went back to your balance\.$/);
    });
  });

  describe("a review's subject, in their own pronouns", () => {
    it("says her, his, or their when not said", () => {
      const line = (subjectPronouns?: string) =>
        presentNotification(notification({
          type: "REVIEW_SELF_SUBMITTED",
          params: { subjectName: "Bo Li", cycleName: "H2", ...(subjectPronouns ? { subjectPronouns } : {}) },
        })).message;
      expect(line("SHE")).toBe("Bo Li submitted her self review in H2.");
      expect(line("HE")).toBe("Bo Li submitted his self review in H2.");
      expect(line("THEY")).toBe("Bo Li submitted their self review in H2.");
      expect(line()).toBe("Bo Li submitted their self review in H2.");
    });
  });

  describe("DATED_ROLE_FAILED", () => {
    it("names the role and the person, and opens their profile", () => {
      const named = presentNotification(
        notification({ type: "DATED_ROLE_FAILED", params: { roleId: "r1", roleName: "Admin", userId: "u1", targetName: "Bo Li" } }),
      );
      const unnamed = presentNotification(notification({ type: "DATED_ROLE_FAILED", params: { targetName: "Bo Li" } }));

      expect(named.title).toBe("Role not given");
      expect(named.message).toBe(
        "The role Admin scheduled for Bo Li from today was not given — you may no longer give it, or the role changed. Give it again if it is still needed.",
      );
      expect(named.href).toBe("/organization/people/u1");
      expect(unnamed.message).toMatch(/^A role scheduled for Bo Li/);
    });
  });

  describe("ROLE_HOLDERS_CHANGED", () => {
    it("names the one person, or counts a batch", () => {
      const one = presentNotification(
        notification({ type: "ROLE_HOLDERS_CHANGED", params: { roleId: "r1", roleName: "Admin", added: true, count: 1, personName: "Bo", actorName: "Ada" } }),
      );
      const many = presentNotification(
        notification({ type: "ROLE_HOLDERS_CHANGED", params: { roleName: "Admin", added: false, count: 12, actorName: "Ada" } }),
      );

      expect(one.message).toBe("Ada gave Admin to Bo.");
      expect(one.href).toBe("/settings/people/roles/r1");
      expect(many.message).toBe("Ada took Admin from 12 people.");
    });
  });

  describe("ROLE_ACCESS_CHANGED", () => {
    it("opens the role on the tab that changed", () => {
      const fields = presentNotification(
        notification({ type: "ROLE_ACCESS_CHANGED", params: { roleId: "r1", roleName: "Manager", what: "FIELD_ACCESS", actorName: "Petr" } }),
      );
      const permissions = presentNotification(
        notification({ type: "ROLE_ACCESS_CHANGED", params: { roleId: "r1", roleName: "Manager", what: "PERMISSIONS", actorName: "Petr" } }),
      );

      expect(fields.href).toBe("/settings/people/roles/r1?tab=field-access");
      expect(permissions.href).toBe("/settings/people/roles/r1?tab=permissions");
    });
  });

  describe("LIFECYCLE_TASKS_ASSIGNED", () => {
    it("counts the recipient's tasks and links to the task list", () => {
      const view = presentNotification(
        notification({ type: "LIFECYCLE_TASKS_ASSIGNED", params: { targetName: "Bo", processType: "ONBOARDING", taskCount: 3 } }),
      );

      expect(view.message).toBe("Bo's onboarding started, and 3 tasks are yours.");
      expect(view.href).toBe("/tasks");
    });
  });

  describe("ACCOUNT_LOCKED", () => {
    it("names the person, says what unlocks it, and links to their profile", () => {
      const view = presentNotification(
        notification({ type: "ACCOUNT_LOCKED", params: { userId: "u42", name: "Ada Lovelace" } }),
      );

      expect(view.title).toBe("Account locked");
      expect(view.message).toBe(
        "Ada Lovelace's account was locked after too many failed login attempts. Send them a password reset to unlock it.",
      );
      expect(view.icon).toBe(SquareLock02Icon);
      expect(view.href).toBe("/organization/people/u42/personal");
    });

    it("follows the person's pronouns", () => {
      const view = presentNotification(
        notification({ type: "ACCOUNT_LOCKED", params: { userId: "u42", name: "Ada Lovelace", pronouns: "SHE" } }),
      );

      expect(view.message).toContain("Send her a password reset");
    });

    it("does not link anywhere when the person is not named in the params", () => {
      const view = presentNotification(notification({ type: "ACCOUNT_LOCKED", params: {} }));

      expect(view.href).toBeNull();
      expect(view.message).toMatch(/^Somebody's account was locked/);
    });
  });
});

describe("an approval request leads to the request itself", () => {
  it("opens the request in full over Home, where the decision's context sits beside Approve and Decline", () => {
    const p = presentNotification(notification({
      type: "TIMEOFF_APPROVAL_REQUESTED",
      targetType: "TIME_OFF_REQUEST",
      targetId: "req-1",
      params: { requesterId: "u-1", requesterName: "Ada", amount: "2" },
    }));
    expect(p.href).toBe("/dashboard?leaveRequest=req-1");
  });

  it("falls back to the person's time off when the notification carries no request", () => {
    const p = presentNotification(notification({ type: "TIMEOFF_APPROVAL_REQUESTED", params: { requesterId: "u-1" } }));
    expect(p.href).toBe("/organization/people/u-1/time-off");
  });
});

describe("a holiday drift", () => {
  const drift = (status: string | null, open: boolean) =>
    presentNotification(
      notification({
        type: "PUBLIC_HOLIDAY_CALENDAR_SOURCE_DRIFT",
        params: { calendarName: "Germany", year: 2027, added: 1 },
        source: status === null ? null : { type: "PUBLIC_HOLIDAY_DRIFT", id: "d1", status, open, details: null },
      }),
    ).message;

  it("waits for someone to apply it while it is open", () => {
    expect(drift("OPEN", true)).toMatch(/Nothing changes until someone applies it\.$/);
  });

  // Every calendar manager holds a copy; one Apply closes them all.
  it("says it was applied once somebody applied it", () => {
    expect(drift("APPLIED", false)).toMatch(/It has been applied\.$/);
  });

  it("says nothing changed once it was dismissed", () => {
    expect(drift("DISMISSED", false)).toMatch(/dismissed; nothing changed\.$/);
  });
});

describe("a holiday source that stopped answering", () => {
  const failing = (params: Record<string, unknown>) =>
    presentNotification(
      notification({
        type: "PUBLIC_HOLIDAY_CALENDAR_SOURCE_FAILING",
        targetType: "PUBLIC_HOLIDAY_CALENDAR",
        targetId: "c1",
        params: { calendarId: "c1", calendarName: "Germany", ...params },
      }),
    );

  it("counts the monthly updates it missed and links to the calendar", () => {
    const p = failing({ failedSweeps: 3 });
    expect(p.message).toMatch(/^The holiday source has not answered the last 3 monthly updates of Germany\./);
    expect(p.href).toBe("/settings/time/public-holidays/c1");
  });

  it("says which year is still empty in December", () => {
    expect(failing({ failedSweeps: 1, emptyYear: "2027" }).message).toBe(
      "The holiday source has not answered the last monthly update of Germany. 2027 of Germany is still empty — load it, or add the days by hand.",
    );
  });

  it("asks only for the empty year when no update was missed", () => {
    expect(failing({ failedSweeps: 0, emptyYear: "2027" }).message).toBe(
      "2027 of Germany is still empty. Load it, or add the days by hand.",
    );
  });
});

describe("a holiday conflict — the source changed days the company edited", () => {
  const conflict = (status: string) =>
    presentNotification(
      notification({
        type: "PUBLIC_HOLIDAY_CALENDAR_SOURCE_DRIFT",
        params: { calendarName: "Germany", year: 2027, changed: 1, conflict: true },
        source: { type: "PUBLIC_HOLIDAY_DRIFT", id: "d1", status, open: status === "OPEN", details: null },
      }),
    );

  it("asks about the edited days and blocks nothing while open", () => {
    const p = conflict("OPEN");
    expect(p.title).toBe("Your holiday edits differ from the source");
    expect(p.message).toMatch(/changed days you edited: 1 changed\./);
    expect(p.message).toMatch(/Your version stays in force until someone takes the source's\.$/);
  });

  it("follows the answer: kept, or taken", () => {
    expect(conflict("DISMISSED").message).toMatch(/Your version was kept\.$/);
    expect(conflict("APPLIED").message).toMatch(/The source's version was taken\.$/);
  });

  // The card's buttons read the drift's details too; a title that asked the ordinary question would contradict them.
  it("asks the conflict's question when only the drift's details say it is one", () => {
    const p = presentNotification(
      notification({
        type: "PUBLIC_HOLIDAY_CALENDAR_SOURCE_DRIFT",
        targetType: "PUBLIC_HOLIDAY_CALENDAR",
        targetId: "c1",
        params: { calendarName: "Germany", year: 2027, changed: 1 },
        source: { type: "PUBLIC_HOLIDAY_DRIFT", id: "d1", status: "OPEN", open: true, details: { kind: "CONFLICT" } },
      }),
    );

    expect(p.title).toBe("Your holiday edits differ from the source");
    expect(p.href).toBe("/settings/time/public-holidays/c1");
  });
});

describe("approvals for somebody else", () => {
  it("a delegate's copy of an approval request says whom it is for", () => {
    const view = presentNotification(
      notification({
        type: "TIMEOFF_APPROVAL_REQUESTED",
        params: { requesterName: "Bob Builder", amount: "2", onBehalfOfName: "Anna Approver" },
      }),
    );
    expect(view.message).toMatch(/· for Anna Approver$/);
  });

  it("a delegate's copy of a cancellation request says whom it is for", () => {
    const view = presentNotification(
      notification({
        type: "TIMEOFF_CANCELLATION_REQUESTED",
        params: { requesterName: "Bob Builder", startDate: "2026-11-02", endDate: "2026-11-06", onBehalfOfName: "Anna Approver" },
      }),
    );
    expect(view.message).toMatch(/asks to cancel approved time off · .+ · for Anna Approver\./);
  });

  it("the approver's own copy says nothing of the kind", () => {
    const view = presentNotification(
      notification({ type: "TIMEOFF_APPROVAL_REQUESTED", params: { requesterName: "Bob Builder", amount: "2" } }),
    );
    expect(view.message).not.toMatch(/for /);
  });

  it("tells a person their leave costs a different number of days after a holiday change", () => {
    const view = presentNotification(
      notification({
        type: "TIMEOFF_REQUEST_REPRICED",
        params: { userId: "u-1", policyName: "Annual Leave", startDate: "2026-12-21", endDate: "2026-12-24", previousAmount: "4", amount: "3" },
      }),
    );
    expect(view.title).toBe("Time off re-priced");
    expect(view.message).toMatch(/^Your Annual Leave request .+ was counted again and now costs 3 days instead of 4 days\.$/);
    expect(view.href).toBe("/organization/people/u-1/time-off");
  });

  it("a delegation tells the delegate who, when and why, and leads to their preferences", () => {
    const view = presentNotification(
      notification({
        type: "TIMEOFF_APPROVALS_DELEGATED",
        params: { delegatorName: "Anna Approver", startDate: "2026-11-02", endDate: "2026-11-06", delegationSource: "LEAVE" },
      }),
    );
    expect(view.title).toBe("Approvals delegated to you");
    expect(view.message).toMatch(/^Anna Approver delegated their leave approvals to you · .+, while they are on leave\./);
    expect(view.href).toBe("/preferences");
  });

  describe("automations", () => {
    it("shows a rule's own message under the rule's name, linked to the person", () => {
      const view = presentNotification(
        notification({ type: "AUTOMATION_MESSAGE", params: { ruleName: "Welcome", text: "Anna starts on Monday.", personId: "p1" } }),
      );

      expect(view.title).toBe("Welcome");
      expect(view.message).toBe("Anna starts on Monday.");
      expect(view.href).toBe("/organization/people/p1/personal");
    });

    it("names the task, whom it is for and the rule that set it", () => {
      const view = presentNotification(
        notification({ type: "AUTOMATION_TASK_ASSIGNED", params: { taskTitle: "Prepare a desk", personName: "Anna", ruleName: "First day", dueDate: "2026-11-03" } }),
      );

      expect(view.title).toBe("A task for you");
      expect(view.message).toMatch(/^Prepare a desk for Anna — set by the flow First day. Due .+.$/);
      expect(view.href).toBe("/tasks");
    });

    it("tells the owner which run failed and opens that run in the editor", () => {
      const view = presentNotification(
        notification({ type: "AUTOMATION_RUN_FAILED", params: { automationRuleId: "r1", runId: "run-7", ruleName: "Welcome", personName: "Anna", error: "MISSING_PLACEHOLDER: managerName" } }),
      );

      expect(view.title).toBe("Flow failed");
      expect(view.message).toBe("Welcome couldn't finish for Anna.");
      expect(view.href).toBe("/automations/r1?run=run-7");
    });

    it("opens the automation when the failed run is not named", () => {
      const view = presentNotification(
        notification({ type: "AUTOMATION_RUN_FAILED", params: { automationRuleId: "r1", ruleName: "Welcome", personName: "Anna" } }),
      );

      expect(view.href).toBe("/automations/r1");
    });

    it.each([
      ["OWNER_LEFT", "Berlin calendar is paused: its owner left the company."],
      ["OWNER_LACKS_RIGHT", "Berlin calendar is paused: its owner can't manage agents and flows any more."],
      ["TARGET_GONE", "Berlin calendar is paused: a step points to something that's gone."],
      ["MANUAL", "Berlin calendar is paused: it was turned off by hand."],
      ["SOMETHING_NEW", "Berlin calendar is paused: it can't run."],
    ])("says why an automation is paused (%s)", (reason, sentence) => {
      const view = presentNotification(
        notification({ type: "AUTOMATION_RULE_PAUSED", params: { automationRuleId: "r1", ruleName: "Berlin calendar", reason, detail: "calendar 42 archived" } }),
      );

      expect(view.title).toBe("Flow paused");
      expect(view.message).toBe(sentence);
      expect(view.href).toBe("/automations/r1");
    });

    it("says a wait ran out, what was not done and in how many days", () => {
      const view = presentNotification(
        notification({ type: "AUTOMATION_WAIT_TIMED_OUT", params: { automationRuleId: "r1", ruleName: "Laptop return", personName: "Anna", until: "TASK_DONE", maxDays: 5 } }),
      );

      expect(view.title).toBe("Flow stopped waiting");
      expect(view.message).toBe("Laptop return stopped waiting for Anna: the task wasn't done in 5 days.");
      expect(view.href).toBe("/automations/r1");
    });

    it("says a wait ran out without the days when they are not sent", () => {
      const view = presentNotification(
        notification({ type: "AUTOMATION_WAIT_TIMED_OUT", params: { automationRuleId: "r1", ruleName: "Laptop return", personName: "Anna", until: "FIELD_FILLED" } }),
      );

      expect(view.message).toBe("Laptop return stopped waiting for Anna: the field wasn't filled in on time.");
    });

    it("reminds the approver of an approval still waiting", () => {
      const view = presentNotification(
        notification({ type: "AUTOMATION_APPROVAL_REMINDER", params: { taskTitle: "Approve 12 days off", personName: "Tom", ruleName: "Long time off", taskId: "t1" } }),
      );

      expect(view.title).toBe("An approval is waiting for you");
      expect(view.message).toBe("Approve 12 days off for Tom still waits for your answer.");
      expect(view.href).toBe("/tasks");
    });
  });

  describe("an answer held with Undo that could not be applied", () => {
    it("names what was not applied, gives the refusal's own words, and opens the request", () => {
      const view = presentNotification(
        notification({
          type: "HELD_ACTION_FAILED",
          targetType: "TIME_OFF_REQUEST",
          targetId: "r1",
          params: { kind: "TIME_OFF_APPROVE", targetName: "Anna Berg", failureCode: "E00409" },
        }),
      );

      expect(view.title).toBe("Your approval of Anna Berg's leave wasn't applied");
      expect(view.message).toBe("Somebody else changed this while you were working on it. Reload and try again.");
      expect(view.href).toBe(requestOnHome("r1"));
    });

    it("a reminder to log hours reads as one, not as a task", () => {
      const view = presentNotification(
        notification({ type: "ATTENDANCE_HOURS_REMINDED", params: { userId: "u1", days: ["2026-11-05"], count: 1 } }),
      );

      expect(view.title).toBe("Log your hours");
      expect(view.kind).toBe("Reminder");
    });

    it.each([
      ["TASK_COMPLETE", "Send the laptop wasn't marked done", "/tasks"],
      ["AUTOMATION_APPROVAL_APPROVE", "Your approval of Send the laptop wasn't applied", "/tasks"],
      ["HUB_PAGE_UNPUBLISH", "Send the laptop wasn't unpublished", "/hub/manage/pages"],
      ["HUB_REMIND", "The reminder about Send the laptop wasn't sent", "/hub/manage/pages/x1/agreed"],
      ["USER_MANAGER_CHANGE", "Send the laptop's new manager wasn't set", "/organization/chart?person=x1"],
      ["ATTENDANCE_REMIND", "The reminder to Send the laptop to log hours wasn't sent", "/attendance"],
      ["TIME_OFF_POLICY_ARCHIVE", "Send the laptop wasn't archived", "/settings/time/leave-type"],
      ["PEOPLE_VIEW_DELETE", "The People view Send the laptop wasn't deleted", "/organization/people"],
      ["CALENDAR_VIEW_DELETE", "The calendar view Send the laptop wasn't deleted", "/calendar"],
      ["ATTENDANCE_VIEW_DELETE", "The attendance view Send the laptop wasn't deleted", "/attendance"],
    ])("%s", (kind, title, href) => {
      const view = presentNotification(
        notification({ type: "HELD_ACTION_FAILED", params: { kind, targetId: "x1", targetName: "Send the laptop", failureCode: "nope" } }),
      );

      expect(view.title).toBe(title);
      // A code the catalogue does not know: no developer's sentence, no generic "try again".
      expect(view.message).toBe("It could not be applied.");
      expect(view.href).toBe(href);
    });

    it("reads as the reader's answer when it does not know what or whom", () => {
      const view = presentNotification(notification({ type: "HELD_ACTION_FAILED", params: { kind: "SOMETHING_NEW" } }));
      expect(view.title).toBe("Your answer wasn't applied");
      expect(view.href).toBeNull();
    });
  });

  describe("the company hub", () => {
    it("asks the reader to agree, naming no version, and opens the page", () => {
      const view = presentNotification(
        notification({ type: "HUB_AGREEMENT_REQUESTED", params: { pageId: "p1", pageTitle: "Travel policy", version: 3, dueOn: "2026-11-20" } }),
      );
      expect(view.message).toMatch(/^Read “Travel policy” and agree to it by .+.$/);
      expect(view.href).toBe("/hub/handbook/p1");
    });

    it("names who reminded", () => {
      const view = presentNotification(
        notification({ type: "HUB_AGREEMENT_REMINDED", params: { pageId: "p1", pageTitle: "Travel policy", version: 3, actorName: "Ann" } }),
      );
      expect(view.message).toBe("Ann reminds you to read “Travel policy” and agree to it.");
    });

    it("tells a manager about one miss by name, or counts several", () => {
      const one = presentNotification(
        notification({ type: "HUB_AGREEMENT_MISSED", params: { count: 1, personName: "Bo", pageTitle: "Travel policy", pageCount: 1 } }),
      );
      const many = presentNotification(notification({ type: "HUB_AGREEMENT_MISSED", params: { count: 4, pageCount: 2 } }));
      expect(one.message).toBe("Bo did not agree to “Travel policy” by the deadline.");
      expect(many.message).toBe("4 people on your team missed the deadlines of 2 pages.");
      expect(many.href).toBe("/hub/manage");
    });

    it("opens a published post", () => {
      const view = presentNotification(
        notification({ type: "HUB_POST_PUBLISHED", params: { postId: "n1", postTitle: "Winter party", authorName: "Ann" } }),
      );
      expect(view.message).toBe("Ann posted “Winter party”.");
      expect(view.href).toBe("/hub/news/n1");
    });
  });
});

describe("a date inside a notification's sentence", () => {
  // The short style with its weekday, the company's order — never the numeric table format ("30.11.2026").
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date("2026-11-19T09:00:00"));
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("reads a due date with its weekday and a comma, the year left out in this year", () => {
    const view = presentNotification(
      notification({ type: "AUTOMATION_TASK_ASSIGNED", params: { taskTitle: "Prepare a desk", personName: "Anna", ruleName: "First day", dueDate: "2026-11-28" } }),
    );
    expect(view.message).toBe("Prepare a desk for Anna — set by the flow First day. Due Sat, 28 Nov.");
  });

  it("reads the joining day the same way", () => {
    const view = presentNotification(
      notification({ type: "TEAM_MEMBER_JOINING", params: { personName: "Anna Smith", date: "2026-11-25", when: "RECORDED" } }),
    );
    expect(view.message).toBe("Anna Smith joins your team on Wed, 25 Nov.");
  });

  it("writes a span of leave with each end's weekday", () => {
    const view = presentNotification(
      notification({ type: "TIMEOFF_REQUEST_APPROVED", params: { policyName: "Annual Leave", startDate: "2026-11-25", endDate: "2026-11-27" } }),
    );
    expect(view.message).toBe("Your Annual Leave request Wed 25 – Fri 27 Nov was approved.");
  });

  it("names the year of a date in another year, without its weekday", () => {
    const view = presentNotification(
      notification({ type: "TIMEOFF_CARRYOVER_EXPIRING", params: { amount: "2", expiresOn: "2027-03-31" } }),
    );
    expect(view.message).toContain("on 31 Mar 2027.");
    expect(view.message).not.toMatch(/\d{2}\.\d{2}\.\d{4}/);
  });
});

describe("a leave's dates with its halves", () => {
  it("names the half the event carries — and writes the range as before when it carries none", () => {
    const firstHalf = presentNotification(
      notification({
        type: "TIMEOFF_REQUEST_APPROVED",
        params: { policyName: "Vacation", startDate: "2026-12-11", endDate: "2026-12-11", startPart: "FIRST_HALF", endPart: "FIRST_HALF" },
      }),
    );
    expect(firstHalf.message).toMatch(/11 Dec(,? 2026)?, first half/);

    const secondHalf = presentNotification(
      notification({
        type: "TIMEOFF_REQUEST_APPROVED",
        params: { policyName: "Vacation", startDate: "2026-12-11", endDate: "2026-12-13", startPart: "SECOND_HALF" },
      }),
    );
    expect(secondHalf.message).toMatch(/11 Dec(,? 2026)? second half – .*13 Dec/);

    const whole = presentNotification(
      notification({ type: "TIMEOFF_REQUEST_APPROVED", params: { policyName: "Vacation", startDate: "2026-12-11", endDate: "2026-12-13" } }),
    );
    expect(whole.message).not.toMatch(/half/);
  });
});
