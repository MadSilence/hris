import type { useTranslations } from "next-intl";
import { formatShortDate, formatShortRange, formatTimeOfDay } from "@/lib/date";
import { formatDayAmount } from "@/models/timeOff/formatDayAmount";
import type { Notification } from "@/models/notifications";
import { hasMessageForCode, messageForCode } from "@/lib/errors/errorMessages";
import { isLanguage } from "@/i18n/locales";
import { leaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { asHourOfDay, asTimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { pronounSelect } from "@/models/user/pronouns";
import { isHeldKind, str, type Params } from "./notificationDestinations";

/** The `notifications` translator, handed to the pure helpers that build a notification's sentence. */
export type NotificationsTranslator = ReturnType<typeof useTranslations<"notifications">>;

/** "onboarding" or "offboarding" — the process a lifecycle notification is about (a `select` in the messages). */
const processKind = (p: Record<string, unknown>): string =>
  p.processType === "OFFBOARDING" ? "offboarding" : "onboarding";

export type NotificationPresentation = {
  title: string;
  message: string;
};

/** A select argument: whether an optional part of the sentence is there. */
export const has = (v: unknown): "yes" | "no" => (str(v).trim() ? "yes" : "no");
const yesNo = (b: boolean): "yes" | "no" => (b ? "yes" : "no");

/** The arguments of an inline `{count, plural, … {{amount} days}}`: the plural by the number, the number as people write it. */
export const dayArgs = (p: Params, amount: string, language?: string): { count: number; amount: string; unit: "HOURS" | "DAYS" } => {
  const unit = p.unit === "HOURS" ? "HOURS" : "DAYS";
  const n = Number(amount);
  if (!Number.isFinite(n)) return { count: 0, amount, unit };
  return { count: n, amount: formatDayAmount(n, language), unit };
};

const signedDays = (t: NotificationsTranslator, p: Params, amount: string, language?: string): string => {
  const n = Number(amount);
  if (!Number.isFinite(n) || amount === "") return t("presenter.anAmount");
  return t("presenter.signedDays", { sign: n > 0 ? "+" : "", ...dayArgs(p, amount, language) });
};

/**
 * A date inside a notification's sentence: the short style with its weekday, the company's order ("due Sat, 30 Nov",
 * "Sat, Nov 30"), the year only when it is not this one — never the numeric table format.
 * Every type goes through here, so a new one gets it too.
 */
export const sentenceDate = (value: unknown, language?: string): string =>
  str(value) ? formatShortDate(str(value), { weekday: true, language }) : "";

/**
 * A leave's dates in a sentence, with its halves when the event carries them — the server writes `startPart` /
 * `endPart` only for a part of a day: "Thu, 11 Dec, first half", "Thu, 11 Dec second half – Sat, 13 Dec".
 */
export const dates = (p: Params, t: NotificationsTranslator, language?: string): string => {
  if (!str(p.startDate)) return "";
  const start = str(p.startDate);
  const end = str(p.endDate) || start;
  return leaveSpanText(
    {
      start,
      end,
      startPart: asTimeOffDayPart(str(p.startPart)),
      endPart: asTimeOffDayPart(str(p.endPart)),
      fromHour: asHourOfDay(str(p.fromHour)),
      toHour: asHourOfDay(str(p.toHour)),
    },
    {
      date: (iso) => formatShortDate(iso, { weekday: true, language }),
      range: (a, b) => formatShortRange(a, b, { weekday: true, language }),
      time: (clock) => formatTimeOfDay(clock, { language }),
    },
    {
      day: (args) => t("presenter.span.day", args),
      range: (args) => t("presenter.span.range", args),
      hours: (args) => t("presenter.span.hours", args),
    },
  );
};

/** The policy of a leave notification: `{hasPolicy, select, yes {{policy} request} other {time off}}`. */
const leave = (p: Params) => ({ hasPolicy: has(p.policyName), policy: str(p.policyName) });

/** The person who did it: `{hasActor, select, yes { by {actor}} other {}}`. */
const by = (p: Params) => ({ hasActor: has(p.actorName), actor: str(p.actorName) });

/** The days a cancellation gave back. */
const returned = (p: Params, language?: string) => {
  const restored = dayArgs(p, str(p.restoredAmount), language);
  return { hasRestored: yesNo(Number(p.restoredAmount) > 0), restoredCount: restored.count, restored: restored.amount, unit: restored.unit };
};

const withReason = (t: NotificationsTranslator, message: string, reason: unknown): string =>
  str(reason).trim() ? t("presenter.withReason", { message, reason: str(reason).trim() }) : message;

/** The `{kind, select, …}` argument of a review message. */
const reviewKind = (kind: unknown): string =>
  kind === "SELF" || kind === "MANAGER" || kind === "PEER" || kind === "UPWARD" ? kind : "other";

/** The `{reason, select, …}` argument of a pause: one of the four codes, else `other`. */
const pauseReason = (reason: unknown): string =>
  reason === "MANUAL" || reason === "OWNER_LEFT" || reason === "OWNER_BLOCKED" || reason === "OWNER_LACKS_RIGHT" || reason === "TARGET_GONE" ? reason : "other";

/** A formatted due date, with its select. */
const dueOn = (value: unknown, language?: string) => ({ hasDue: has(value), due: sentenceDate(value, language) });

/** "1 day added, 1 moved", as the counts of one change of a country's holidays. */
export const holidayDays = (p: Params) => {
  const added = Number(p.added) || 0;
  const moved = Number(p.moved) || 0;
  return { added, moved, removed: Number(p.removed) || 0, both: added + moved };
};

/**
 * A stored notification's own title and message, rendered at read time from its type and params. The inbox writes some
 * types in its own sentence and takes these where it has none, or where a name it needs is missing; a type it always
 * writes itself has no text here. Every type is one message of the `notifications` catalogue with named arguments.
 */
export const presentNotification = (n: Notification, t: NotificationsTranslator, language?: string): NotificationPresentation => {
  const p = n.params ?? {};
  const person = str(p.targetName) || t("fallback.aPerson");
  const cycle = str(p.cycleName) || t("fallback.aReviewCycle");

  switch (n.type) {
    case "TIMEOFF_APPROVAL_REQUESTED": {
      return {
        title: t("presenter.approvalRequested.title"),
        // A delegate's copy says whom they are answering for ("for Anna").
        message: t("presenter.approvalRequested.message", {
          requester: str(p.requesterName) || t("fallback.anEmployee"),
          ...dayArgs(p, str(p.amount), language),
          dates: dates(p, t, language),
          forSomeone: has(p.onBehalfOfName),
          onBehalfOf: str(p.onBehalfOfName),
        }),
      };
    }
    case "TIMEOFF_REQUEST_UNANSWERED":
      return {
        title: t("presenter.requestUnanswered.title"),
        message: t("presenter.requestUnanswered.message", {
          requester: str(p.requesterName) || t("fallback.anEmployee"),
          dates: dates(p, t, language),
          forSomeone: has(p.onBehalfOfName),
          onBehalfOf: str(p.onBehalfOfName),
        }),
      };
    case "TIMEOFF_LEAVE_RECORDED":
      return {
        title: t("presenter.leaveRecorded.title"),
        message: t("presenter.leaveRecorded.message", {
          requester: str(p.requesterName) || t("fallback.anEmployee"),
          ...dayArgs(p, str(p.amount), language),
          dates: dates(p, t, language),
        }),
      };
    case "TIMEOFF_DECIDED_OVER_YOU":
      return {
        title: t("presenter.decidedOverYou.title"),
        message: t("presenter.decidedOverYou.message", {
          ...by(p),
          requester: str(p.requesterName) || t("fallback.anEmployee"),
          dates: dates(p, t, language),
        }),
      };
    case "TIMEOFF_CANCELLATION_REQUESTED":
      return {
        title: t("presenter.cancellationRequested.title"),
        message: withReason(
          t,
          // A delegate is asked too, and is told whom they answer for — as with the request itself.
          t("presenter.cancellationRequested.message", {
            requester: str(p.requesterName) || t("fallback.anEmployee"),
            dates: dates(p, t, language),
            forSomeone: has(p.onBehalfOfName),
            onBehalfOf: str(p.onBehalfOfName),
          }),
          p.reason,
        ),
      };
    case "TIMEOFF_REQUEST_CANCELLED":
      return {
        title: t("presenter.requestCancelled.title"),
        message: withReason(
          t,
          t("presenter.requestCancelled.message", { requester: str(p.requesterName) || t("fallback.anEmployee"), dates: dates(p, t, language) }),
          p.reason,
        ),
      };
    case "TIMEOFF_REQUEST_APPROVED":
      return {
        title: t("presenter.requestApproved.title"),
        message: t("presenter.requestApproved.message", { ...leave(p), dates: dates(p, t, language), ...by(p) }),
      };
    case "TIMEOFF_REQUEST_REJECTED":
      // "{full name} declined your time off request" / "{Policy}, {dates}" / "Comment: {text}" when there is one.
      return {
        title: t("presenter.requestRejected.title", by(p)),
        message: t("presenter.requestRejected.message", {
          ...leave(p),
          hasDates: has(p.startDate),
          dates: dates(p, t, language),
          hasComment: has(p.comment ?? p.reason),
          comment: str(p.comment ?? p.reason).trim(),
        }),
      };
    case "TIMEOFF_CANCELLATION_APPROVED":
      return {
        title: t("presenter.cancellationApproved.title"),
        message: t("presenter.cancellationApproved.message", { ...leave(p), dates: dates(p, t, language), ...by(p), ...returned(p, language) }),
      };
    case "TIMEOFF_CANCELLATION_DECLINED":
      return {
        title: t("presenter.cancellationDeclined.title", { lapsed: yesNo(p.lapsed === true) }),
        message: t("presenter.cancellationDeclined.message", {
          ...leave(p), dates: dates(p, t, language), ...by(p), lapsed: yesNo(p.lapsed === true),
        }),
      };
    case "TIMEOFF_LEAVE_FILED_FOR_YOU":
      return {
        title: t("presenter.leaveFiledForYou.title"),
        message: t("presenter.leaveFiledForYou.message", {
          ...leave(p), dates: dates(p, t, language), ...by(p), waits: yesNo(p.waits === true),
        }),
      };
    case "TIMEOFF_LEAVE_CHANGED":
      return {
        title: t("presenter.leaveChanged.title"),
        message: t("presenter.leaveChanged.message", {
          ...leave(p), dates: dates(p, t, language), ...by(p), waits: yesNo(p.waits === true),
        }),
      };
    case "TIMEOFF_LEAVE_CANCELLED":
      return {
        title: t("presenter.leaveCancelled.title"),
        message: withReason(
          t,
          t("presenter.leaveCancelled.message", {
            ...leave(p),
            dates: dates(p, t, language),
            ...by(p),
            ...returned(p, language),
            cause: str(p.cause) || "none",
          }),
          p.reason,
        ),
      };
    case "TIMEOFF_POLICY_ASSIGNED": {
      const args = {
        ...leave(p),
        hasFrom: has(p.effectiveFrom),
        from: sentenceDate(p.effectiveFrom, language),
      };
      return {
        title: t("presenter.policyAssigned.title"),
        message: str(p.actorName)
          ? t("presenter.policyAssigned.withActor", { ...args, actor: str(p.actorName) })
          : t("presenter.policyAssigned.withoutActor", args),
      };
    }
    case "TIMEOFF_POLICY_ENDED": {
      const args = {
        ...leave(p),
        hasUntil: has(p.effectiveTo),
        until: sentenceDate(p.effectiveTo, language),
      };
      return {
        title: t("presenter.policyEnded.title"),
        message: str(p.actorName)
          ? t("presenter.policyEnded.withActor", { ...args, actor: str(p.actorName) })
          : t("presenter.policyEnded.withoutActor", args),
      };
    }
    case "TIMEOFF_APPROVALS_DELEGATED":
      return {
        title: t("presenter.approvalsDelegated.title"),
        message: t("presenter.approvalsDelegated.message", {
          delegator: str(p.delegatorName) || t("fallback.aColleague"),
          hasDates: has(dates(p, t, language)),
          dates: dates(p, t, language),
          onLeave: yesNo(str(p.delegationSource) === "LEAVE"),
          pronoun: pronounSelect(str(p.delegatorPronouns)),
          waiting: Number(p.waitingCount ?? 0) || 0,
        }),
      };
    case "TIMEOFF_BALANCE_ADJUSTED": {
      if (str(p.holidayName)) {
        return {
          title: t("presenter.dayInLieu.title"),
          message: t("presenter.dayInLieu.message", {
            half: yesNo(p.half === true),
            holiday: str(p.holidayName),
            hasUntil: has(p.takeBy),
            until: sentenceDate(p.takeBy, language),
          }),
        };
      }
      const args = { ...leave(p), amount: signedDays(t, p, str(p.amount), language) };
      return {
        title: t("presenter.balanceAdjusted.title"),
        message: withReason(
          t,
          str(p.actorName)
            ? t("presenter.balanceAdjusted.withActor", { ...args, actor: str(p.actorName) })
            : t("presenter.balanceAdjusted.withoutActor", args),
          p.reason,
        ),
      };
    }
    case "TIMEOFF_REQUEST_REPRICED": {
      const previous = dayArgs(p, str(p.previousAmount), language);
      return {
        title: t("presenter.requestRepriced.title"),
        message: t("presenter.requestRepriced.message", {
          ...leave(p),
          // The approver's copy names the person; theirs says "your".
          forDecider: has(p.requesterName),
          requester: str(p.requesterName),
          wentNegative: yesNo(p.wentNegative === true || p.wentNegative === "true"),
          dates: dates(p, t, language),
          ...dayArgs(p, str(p.amount), language),
          hasPrevious: has(p.previousAmount),
          previousCount: previous.count,
          previous: previous.amount,
        }),
      };
    }
    case "MANAGER_CHANGED": {
      const actor = str(p.actorName);
      const manager = str(p.managerName);
      return {
        title: t("presenter.managerChanged.title"),
        message: manager
          ? actor
            ? t("presenter.managerChanged.setWithActor", { actor, manager })
            : t("presenter.managerChanged.setWithoutActor", { manager })
          : actor
            ? t("presenter.managerChanged.removedWithActor", { actor })
            : t("presenter.managerChanged.removedWithoutActor"),
      };
    }
    case "ORG_UNIT_ASSIGNED":
    case "ORG_UNIT_UNASSIGNED": {
      const unit = {
        kind: str(p.unitKind) === "TEAM" ? "team" : "department",
        hasUnit: has(p.unitName),
        unit: str(p.unitName),
      };
      const actor = str(p.actorName);
      const joined = n.type === "ORG_UNIT_ASSIGNED";
      return {
        title: joined
          ? t("presenter.orgUnit.assignedTitle", { kind: unit.kind })
          : t("presenter.orgUnit.unassignedTitle", { kind: unit.kind }),
        message: joined
          ? actor
            ? t("presenter.orgUnit.assignedWithActor", { ...unit, actor })
            : t("presenter.orgUnit.assignedWithoutActor", unit)
          : actor
            ? t("presenter.orgUnit.unassignedWithActor", { ...unit, actor })
            : t("presenter.orgUnit.unassignedWithoutActor", unit),
      };
    }
    case "POSITION_CHANGED": {
      const actor = str(p.actorName);
      const job = str(p.jobName);
      return {
        title: t("presenter.positionChanged.title"),
        message: p.cleared === true || !job
          ? actor
            ? t("presenter.positionChanged.clearedWithActor", { actor })
            : t("presenter.positionChanged.clearedWithoutActor")
          : actor
            ? t("presenter.positionChanged.setWithActor", { actor, job })
            : t("presenter.positionChanged.setWithoutActor", { job }),
      };
    }
    case "DOCUMENT_ADDED_TO_FILE": {
      return {
        title: t("presenter.documentAdded.title"),
        message: t("presenter.documentAdded.message", {
          who: str(p.actorName) || t("fallback.somebody"),
          file: str(p.fileName) || t("fallback.aDocument"),
        }),
      };
    }
    case "DOCUMENT_EXPIRING_SOON":
    case "DOCUMENT_EXPIRED": {
      const key = n.type === "DOCUMENT_EXPIRED" ? "documentExpired" : "documentExpiringSoon";
      const person = str(p.personName);
      return {
        title: t(`presenter.${key}.title`),
        // The person reads "your", HR reads whose: the name travels only to others.
        message: t(`presenter.${key}.message`, {
          file: str(p.fileName) || t("fallback.aDocument"),
          hasPerson: person ? "yes" : "no",
          person,
          ...dueOn(p.expiresOn, language),
        }),
      };
    }
    case "DOCUMENT_REQUESTED": {
      return {
        title: t("presenter.documentRequested.title"),
        message: t("presenter.documentRequested.message", {
          who: str(p.actorName) || t("fallback.somebody"),
          what: str(p.title) || t("fallback.aDocument"),
          ...dueOn(p.dueDate, language),
        }),
      };
    }
    case "FORM_SENT":
    case "FORM_REMINDED": {
      return {
        title: t(n.type === "FORM_SENT" ? "presenter.formSent.title" : "presenter.formReminded.title"),
        message: t(n.type === "FORM_SENT" ? "presenter.formSent.message" : "presenter.formReminded.message", {
          form: str(p.formName) || t("fallback.aForm"),
          ...dueOn(p.dueDay, language),
        }),
      };
    }
    case "DOCUMENT_REQUEST_FULFILLED": {
      // What the reader asked for came — the file, in the person's Documents.
      return {
        title: t("presenter.documentRequestFulfilled.title"),
        message: t("presenter.documentRequestFulfilled.message", {
          who: str(p.actorName) || t("fallback.somebody"),
          what: str(p.title) || t("fallback.aDocument"),
        }),
      };
    }
    case "DOCUMENT_SIGNATURE_DECLINED":
    case "DOCUMENT_SIGNATURE_EXPIRED":
    case "DOCUMENT_SIGNER_UNAVAILABLE":
    case "DOCUMENT_SIGNATURE_CANCELLED": {
      const keys: Record<
        string,
        "signatureDeclined" | "signatureExpired" | "signerUnavailable" | "signatureCancelled"
      > = {
        DOCUMENT_SIGNATURE_DECLINED: "signatureDeclined",
        DOCUMENT_SIGNATURE_EXPIRED: "signatureExpired",
        DOCUMENT_SIGNER_UNAVAILABLE: "signerUnavailable",
        DOCUMENT_SIGNATURE_CANCELLED: "signatureCancelled",
      };
      const key = keys[n.type];
      const reason = str(p.reason);
      return {
        title: t(`presenter.${key}.title`),
        message: t(`presenter.${key}.message`, {
          what: str(p.title) || t("fallback.aDocument"),
          who: str(p.signerName) || str(p.actorName) || t("fallback.somebody"),
          hasReason: reason ? "yes" : "no",
          reason,
        }),
      };
    }
    case "LIFECYCLE_TASK_DUE": {
      return {
        title: t("presenter.taskDue.title"),
        message: t("presenter.taskDue.message", {
          task: str(p.taskTitle) || t("fallback.ATask"),
          ofProcess: has(p.processId),
          target: person,
          kind: processKind(p),
        }),
      };
    }
    case "LIFECYCLE_TASK_OVERDUE": {
      return {
        title: t("presenter.taskOverdue.title"),
        message: t("presenter.taskOverdue.message", {
          task: str(p.taskTitle) || t("fallback.ATask"),
          target: person,
          kind: processKind(p),
          ...dueOn(p.dueDate, language),
          hasAssignee: has(p.assigneeName),
          assignee: str(p.assigneeName),
        }),
      };
    }
    case "LIFECYCLE_TASKS_ASSIGNED": {
      const count = Number(p.taskCount) || 0;
      const kind = processKind(p);
      const due = dueOn(p.firstDueDate, language);
      // A task added to a running process, or given to somebody else: one task, named.
      if (str(p.assignedTaskTitle)) {
        return {
          title: t("presenter.tasksAssigned.oneTitle"),
          message: t("presenter.tasksAssigned.assigned", { task: str(p.assignedTaskTitle), target: person, kind, ...due }),
        };
      }
      // A task that waited for another and has just opened: one task, named.
      if (str(p.openedTaskTitle)) {
        return {
          title: t("presenter.tasksAssigned.oneTitle"),
          message: t("presenter.tasksAssigned.opened", { task: str(p.openedTaskTitle), target: person, kind, ...due }),
        };
      }
      return {
        title: t("presenter.tasksAssigned.title", { count }),
        message: t("presenter.tasksAssigned.started", {
          target: str(p.targetName) || t("fallback.APerson"),
          kind,
          count,
          ...due,
        }),
      };
    }
    case "LIFECYCLE_PROCESS_STEP_FAILED": {
      const kind = processKind(p);
      return {
        title: t("presenter.stepFailed.title", { kind }),
        message: t("presenter.stepFailed.message", { target: str(p.targetName) || t("fallback.APerson"), kind }),
      };
    }
    // Automations. A rule's own message is the author's text, rendered
    // for this person by the engine; the failures, the pause and a wait that ran out are about the automation, and go to
    // its owner (or whom the step names); an approval reminder goes to the approver.
    case "AUTOMATION_MESSAGE": {
      return {
        title: str(p.ruleName) || t("fallback.automation"),
        message: str(p.text) || t("fallback.automationMessage"),
      };
    }
    case "AUTOMATION_TASK_ASSIGNED": {
      return {
        title: t("presenter.automationTask.title"),
        message: t("presenter.automationTask.message", {
          task: str(p.taskTitle) || t("fallback.ATask"),
          hasPerson: has(p.personName),
          person: str(p.personName),
          hasRule: has(p.ruleName),
          rule: str(p.ruleName),
          ...dueOn(p.dueDate, language),
        }),
      };
    }
    case "AUTOMATION_RUN_FAILED": {
      // "{Automation} couldn't finish for {Name}."
      return {
        title: t("presenter.automationRunFailed.title"),
        message: t("presenter.automationRunFailed.message", {
          rule: str(p.ruleName) || t("fallback.anAutomation"),
          person: str(p.personName) || t("fallback.aPerson"),
        }),
      };
    }
    case "AUTOMATION_RULE_PAUSED": {
      // The reason is a code (MANUAL, OWNER_LEFT, OWNER_BLOCKED, OWNER_LACKS_RIGHT, TARGET_GONE); `detail` is the engine's and not shown.
      return {
        title: t("presenter.automationPaused.title"),
        message: t("presenter.automationPaused.message", {
          rule: str(p.ruleName) || t("fallback.anAutomation"),
          reason: pauseReason(p.reason),
        }),
      };
    }
    case "AUTOMATION_WAIT_TIMED_OUT": {
      // A wait set to "Stop and tell someone" ran out: the people it names are told.
      const days = Number(p.maxDays);
      const hasDays = str(p.maxDays) !== "" && Number.isFinite(days) && days > 0;
      return {
        title: t("presenter.automationWaitTimedOut.title"),
        message: t("presenter.automationWaitTimedOut.message", {
          rule: str(p.ruleName) || t("fallback.anAutomation"),
          person: str(p.personName) || t("fallback.aPerson"),
          what: str(p.until) === "TASK_DONE" || str(p.until) === "FIELD_FILLED" ? str(p.until) : "other",
          hasDays: yesNo(hasDays),
          days: hasDays ? days : 0,
        }),
      };
    }
    case "AUTOMATION_APPROVAL_REMINDER": {
      // "Remind them every day" on an approval nobody has answered yet: the approver is reminded.
      return {
        title: t("presenter.automationApprovalReminder.title"),
        message: t("presenter.automationApprovalReminder.message", {
          task: str(p.taskTitle) || t("fallback.ATask"),
          hasPerson: has(p.personName),
          person: str(p.personName),
        }),
      };
    }
    case "INVITATION_FAILED": {
      // A scheduled invitation outside any process that could not go out — told to whoever scheduled it.
      return {
        title: t("presenter.invitationFailed.title"),
        message: t("presenter.invitationFailed.message", { target: person, pronoun: pronounSelect(str(p.targetPronouns)) }),
      };
    }
    case "DATED_ROLE_FAILED": {
      // A role scheduled from a later day that was not given on the day — told to whoever scheduled it.
      return {
        title: t("presenter.datedRoleFailed.title"),
        message: t("presenter.datedRoleFailed.message", { hasRole: p.roleName ? "yes" : "no", role: str(p.roleName), target: person }),
      };
    }
    case "ACCOUNT_LOCKED": {
      // Sent to the person's manager and to whoever holds BLOCK over them — the people who can send
      // the password reset that lifts the lock.
      return {
        title: t("presenter.accountLocked.title"),
        message: t("presenter.accountLocked.message", { name: str(p.name) || t("fallback.somebody"), pronoun: pronounSelect(str(p.pronouns)) }),
      };
    }
    case "SECURITY_CHANGED": {
      // Every System Owner is told when somebody changes how people sign in.
      const who = str(p.actorName) || t("fallback.somebody");
      const whom = str(p.name);
      const event = str(p.event);
      const message =
        event === "SCIM_BLOCK_REFUSED"
          ? t("presenter.securityChanged.scimBlockRefused", { whom: whom || t("fallback.aSystemOwner") })
          : event === "MFA_RESET"
            ? t("presenter.securityChanged.mfaReset", { who, whom: whom || t("fallback.aPerson") })
            : event === "MFA_POLICY_CHANGED"
              ? t("presenter.securityChanged.mfaPolicyChanged", { who })
              : event === "IDENTITY_CONNECTION_UPDATED"
                ? t("presenter.securityChanged.identityConnectionUpdated", { who })
                : event === "SCIM_TOKEN_ISSUED"
                  ? t("presenter.securityChanged.scimTokenIssued", { who })
                  : event === "IDP_GROUP_ROLES_CHANGED"
                    ? t("presenter.securityChanged.idpGroupRolesChanged", { who })
                    : t("presenter.securityChanged.other", { who });
      return {
        title: t("presenter.securityChanged.title"),
        message,
      };
    }
    case "TRIAL_EXTENDED": {
      // To the admins who manage billing. No name: the days come from noddo, not from a person.
      const days = Number(p.days) || 0;
      const credits = Number(p.credits) || 0;
      const what = days > 0 && credits > 0 ? "both" : days > 0 ? "days" : "credits";
      const until = sentenceDate(p.trialEndsOn, language);
      return {
        title: t("presenter.trialExtended.title"),
        message: t("presenter.trialExtended.message", { what, days, credits, hasUntil: yesNo(Boolean(until)), until }),
      };
    }
    case "OUTSIDE_CLIENT_CONNECTED":
      return {
        title: t("presenter.outsideClientConnected.title"),
        message: t("presenter.outsideClientConnected.message", { client: str(p.clientName) || t("fallback.anApp") }),
      };
    case "ASSISTANT_BUDGET_LOW":
      return {
        title: t("presenter.assistantBudgetLow.title"),
        message: t("presenter.assistantBudgetLow.message", {
          trial: p.trial === true || str(p.trial) === "true" ? "true" : "false",
          percent: Number(p.percent ?? 80),
        }),
      };
    case "INTEGRATION_FAILING": {
      // To whoever set it up. Settings → Integrations has no screen yet, so there is nowhere to send them.
      const name = str(p.name) || t("fallback.anApp");
      return {
        title: t("presenter.integrationFailing.title"),
        message:
          str(p.event) === "WEBHOOK_ENDPOINT_DISABLED"
            ? t("presenter.integrationFailing.webhookDisabled", { name })
            : t("presenter.integrationFailing.connectionBroken", { name }),
      };
    }
    // Performance reviews. A review's own page is the reviewer's; a cycle's is its runner's.
    case "REVIEW_CYCLE_LAUNCHED": {
      return {
        title: t("presenter.reviewCycleLaunched.title"),
        message: t("presenter.reviewCycleLaunched.message", {
          cycle: str(p.cycleName) || t("fallback.AReviewCycle"),
          ...dueOn(p.firstDueOn, language),
        }),
      };
    }
    case "REVIEW_ASSIGNED": {
      return {
        title: t("presenter.reviewAssigned.title"),
        message: t("presenter.reviewAssigned.message", {
          kind: reviewKind(p.kind),
          hasSubject: has(p.subjectName),
          subject: str(p.subjectName),
          cycle,
        }),
      };
    }
    case "REVIEW_DUE_SOON": {
      return {
        title: t("presenter.reviewDueSoon.title"),
        message: t("presenter.reviewDueSoon.message", {
          kind: reviewKind(p.kind),
          hasSubject: has(p.subjectName),
          subject: str(p.subjectName),
          cycle,
          ...dueOn(p.dueDate, language),
        }),
      };
    }
    case "REVIEW_DUE": {
      return {
        title: t("presenter.reviewDue.title"),
        message: t("presenter.reviewDue.message", {
          kind: reviewKind(p.kind),
          hasSubject: has(p.subjectName),
          subject: str(p.subjectName),
          cycle,
        }),
      };
    }
    case "REVIEW_REMINDER": {
      return {
        title: t("presenter.reviewReminder.title"),
        message: t("presenter.reviewReminder.message", { kind: reviewKind(p.kind), cycle }),
      };
    }
    case "REVIEW_OVERDUE": {
      return {
        title: t("presenter.reviewOverdue.title"),
        message: t("presenter.reviewOverdue.message", {
          reviewer: str(p.reviewerName) || t("fallback.aReviewer"),
          kind: reviewKind(p.kind),
          subject: str(p.subjectName) || t("fallback.aPerson"),
          cycle: str(p.cycleName) || t("fallback.yourCycle"),
          due: sentenceDate(p.dueDate, language),
        }),
      };
    }
    case "REVIEW_DECLINED": {
      return {
        title: t("presenter.reviewDeclined.title"),
        message: t("presenter.reviewDeclined.message", {
          reviewer: str(p.reviewerName) || t("fallback.aColleague"),
          subject: str(p.subjectName) || t("fallback.aPerson"),
          cycle: str(p.cycleName) || t("fallback.yourCycle"),
        }),
      };
    }
    case "REVIEW_SELF_SUBMITTED": {
      return {
        title: t("presenter.reviewSelfSubmitted.title"),
        message: t("presenter.reviewSelfSubmitted.message", {
          subject: str(p.subjectName) || t("fallback.oneOfYourPeople"),
          // The person the review is about, in their own pronouns; "their" when not said.
          pronoun: pronounSelect(str(p.subjectPronouns)),
          cycle,
        }),
      };
    }
    case "REVIEW_AMENDED": {
      return {
        title: t("presenter.reviewAmended.title"),
        message: t("presenter.reviewAmended.message", { cycle }),
      };
    }
    case "REVIEW_ACKNOWLEDGED": {
      return {
        title: t("presenter.reviewAcknowledged.title"),
        message: t("presenter.reviewAcknowledged.message", {
          subject: str(p.subjectName) || t("fallback.oneOfYourPeople"),
          // The person the review is about, in their own pronouns; "their" when not said.
          pronoun: pronounSelect(str(p.subjectPronouns)),
          cycle,
          commented: yesNo(p.commented === true),
        }),
      };
    }
    case "REVIEW_PEERS_TO_APPROVE": {
      return {
        title: t("presenter.reviewPeersToApprove.title"),
        message: t("presenter.reviewPeersToApprove.message", {
          subject: str(p.subjectName) || t("fallback.oneOfYourPeople"),
          // The person the review is about, in their own pronouns; "their" when not said.
          pronoun: pronounSelect(str(p.subjectPronouns)),
          cycle,
        }),
      };
    }
    case "REVIEW_PEERS_APPROVED": {
      return {
        title: t("presenter.reviewPeersApproved.title"),
        message: p.autoApproved === true
          ? t("presenter.reviewPeersApproved.auto", { cycle })
          : t("presenter.reviewPeersApproved.manual", { cycle }),
      };
    }
    case "REVIEW_TO_APPROVE": {
      return {
        title: t("presenter.reviewToApprove.title"),
        message: t("presenter.reviewToApprove.message", { subject: str(p.subjectName) || t("fallback.aPerson"), cycle }),
      };
    }
    case "REVIEW_APPROVED": {
      return {
        title: t("presenter.reviewApproved.title"),
        message: t("presenter.reviewApproved.message", { subject: str(p.subjectName) || t("fallback.aPerson"), cycle }),
      };
    }
    case "REVIEW_SENT_BACK": {
      return {
        title: t("presenter.reviewSentBack.title"),
        message: t("presenter.reviewSentBack.message", { subject: str(p.subjectName) || t("fallback.aPerson"), cycle }),
      };
    }
    // The company hub: a must-read page asks, reminds and is missed; a post goes out.
    case "HUB_AGREEMENT_REQUESTED":
    case "HUB_AGREEMENT_DUE_SOON":
    case "HUB_AGREEMENT_REMINDED": {
      const key =
        n.type === "HUB_AGREEMENT_REQUESTED" ? "hubAgreementRequested" : n.type === "HUB_AGREEMENT_DUE_SOON" ? "hubAgreementDueSoon" : "hubAgreementReminded";
      return {
        title: t(`presenter.${key}.title`),
        message: t(`presenter.${key}.message`, {
          page: str(p.pageTitle),
          ...dueOn(p.dueOn, language),
          ...by(p),
        }),
      };
    }
    case "HUB_AGREEMENT_MISSED": {
      const count = Number(p.count) || 0;
      return {
        title: t("presenter.hubAgreementMissed.title"),
        message: t("presenter.hubAgreementMissed.message", {
          single: yesNo(count === 1 && Boolean(str(p.personName)) && Boolean(str(p.pageTitle))),
          person: str(p.personName),
          page: str(p.pageTitle),
          names: str(p.personName) || str(p.names) || t("fallback.aPerson"),
          more: Number(p.more) || 0,
          pageCount: Number(p.pageCount) || 1,
        }),
      };
    }
    // Notes about a person: who and about whom, never the note's text.
    case "PERSON_NOTE_MENTIONED":
      return {
        title: t("presenter.noteMention.title"),
        message: t("presenter.noteMention.message", {
          author: str(p.authorName) || t("fallback.aPerson"),
          person: str(p.personName) || t("fallback.aPerson"),
        }),
      };
    // A task written by hand with Add task, and a due date somebody moved.
    case "ATTENDANCE_HOURS_REMINDED": {
      const days = Array.isArray(p.days) ? p.days.map(String) : [];
      return {
        title: t("presenter.hoursReminded.title"),
        message: t("presenter.hoursReminded.message", {
          count: days.length || Number(p.count) || 0,
          days: days.length === 1
            ? formatShortDate(days[0], { weekday: true, language })
            : formatShortRange(str(p.from), str(p.to), { language }),
        }),
      };
    }
    case "HOME_ADDRESS_ASKED":
      return {
        title: t("presenter.homeAddressAsked.title"),
        message: t("presenter.homeAddressAsked.message", {
          company: str(p.companyName) || t("fallback.yourCompany"),
          hasHolidays: has(p.holidaysOf),
          holidays: str(p.holidaysOf),
        }),
      };
    case "TASK_ASSIGNED":
      return {
        title: t("presenter.taskAssigned.title"),
        message: t("presenter.taskAssigned.message", {
          task: str(p.taskTitle) || t("fallback.ATask"),
          hasPerson: has(p.personName),
          person: str(p.personName),
          author: str(p.authorName) || t("fallback.somebody"),
          ...dueOn(p.dueDate, language),
        }),
      };
    case "TASK_DUE_MOVED":
      return {
        title: t("presenter.taskDueMoved.title"),
        message: t("presenter.taskDueMoved.message", {
          task: str(p.taskTitle) || t("fallback.ATask"),
          hasPerson: has(p.personName),
          person: str(p.personName),
          author: str(p.authorName) || t("fallback.somebody"),
          ...dueOn(p.dueDate, language),
          hasPrevious: has(p.previousDueDate),
          previous: sentenceDate(p.previousDueDate, language),
        }),
      };
    case "LIFECYCLE_PROCESSES_YOURS":
      return {
        title: t("presenter.processesYours.title", { count: Number(p.processCount) || 1 }),
        message: t("presenter.processesYours.message", { person: str(p.personName) || t("fallback.somebody") }),
      };
    case "TASKS_HANDED_OVER":
      return {
        title: t("presenter.tasksHandedOver.title", { count: Number(p.taskCount) || 1 }),
        message: t("presenter.tasksHandedOver.message", {
          reason: str(p.reason) || "LEAVER",
          person: str(p.personName) || t("fallback.somebody"),
          count: Number(p.taskCount) || 1,
          ...dueOn(p.firstDueDate, language),
        }),
      };
    case "PERSON_NOTE_TASK_ASSIGNED":
      return {
        title: t("presenter.noteTask.title"),
        message: t("presenter.noteTask.message", {
          task: str(p.taskTitle) || t("fallback.ATask"),
          hasPerson: has(p.personName),
          person: str(p.personName),
          author: str(p.authorName) || t("fallback.aPerson"),
          ...dueOn(p.dueDate, language),
        }),
      };
    case "HUB_POST_PUBLISHED":
      return {
        title: t("presenter.hubPostPublished.title"),
        message: t("presenter.hubPostPublished.message", { author: str(p.authorName) || t("fallback.aPerson"), title: str(p.postTitle) }),
      };
    case "TEAM_MEMBER_JOINING":
    case "TEAM_MEMBER_LEAVING": {
      const joining = n.type === "TEAM_MEMBER_JOINING";
      const key = joining ? "teamMemberJoining" : "teamMemberLeaving";
      const today = str(p.when) === "TODAY";
      return {
        title: t(`presenter.${key}.${today ? "todayTitle" : "title"}`),
        message: t(`presenter.${key}.message`, {
          person: str(p.personName) || t("fallback.APerson"),
          when: today ? "today" : str(p.when) === "PAST" ? "past" : "ahead",
          date: sentenceDate(p.date, language),
        }),
      };
    }
    case "TEAM_MEMBERS_MOVED":
      return {
        title: t("presenter.teamMembersMoved.title"),
        message: t("presenter.teamMembersMoved.message", {
          hasLeaver: has(p.leaverName),
          leaver: str(p.leaverName),
          hasPerson: has(p.personName),
          person: str(p.personName),
          count: Number(p.count) || 1,
        }),
      };
    case "LIFECYCLE_PROCESS_COMPLETED": {
      return {
        title: t("presenter.processCompleted.title", { kind: str(p.processType) === "OFFBOARDING" ? "offboarding" : "onboarding" }),
        message: t("presenter.processCompleted.message", {
          kind: str(p.processType) === "OFFBOARDING" ? "offboarding" : "onboarding",
          target: str(p.targetName) || t("fallback.aPerson"),
        }),
      };
    }
    case "TIMEOFF_POLICY_CHANGE_FAILED": {
      return {
        title: t("presenter.policyChangeFailed.title"),
        message: t("presenter.policyChangeFailed.message", {
          hasPolicy: has(p.policyName),
          policy: str(p.policyName),
          date: sentenceDate(p.effectiveAt, language),
        }),
      };
    }
    case "TIMEOFF_REQUESTS_NOW_SHORT": {
      return {
        title: t("presenter.requestsNowShort.title"),
        message: t("presenter.requestsNowShort.message", {
          hasPolicy: has(p.policyName),
          policy: str(p.policyName),
          count: Number(p.count) || 1,
        }),
      };
    }
    case "SHARED_WITH_YOU": {
      return {
        title: t("presenter.sharedWithYou.title"),
        message: t("presenter.sharedWithYou.message", {
          ...by(p),
          hasName: has(p.name),
          name: str(p.name),
        }),
      };
    }
    case "HELD_ACTION_FAILED": {
      // An answer held with Undo that the server could not apply when its moment came: told to whoever answered,
      // with the refusal's own words — the request was withdrawn, someone else answered first, the right was lost.
      const kind = str(p.kind);
      const target = str(p.targetName);
      const code = str(p.failureCode);
      return {
        title: t("presenter.heldActionFailed.title", { kind: isHeldKind(kind) && target ? kind : "other", target }),
        message: hasMessageForCode(code)
          ? messageForCode(code, undefined, Array.isArray(p.failureParams) ? p.failureParams.map(String) : undefined, isLanguage(language) ? language : undefined)
          : t("presenter.heldActionFailed.noReason"),
      };
    }
    // Lines of what the reader answered or gave themself: the person or the profile it was about.
    case "PROFILE_CHANGE_ANSWERED":
      return {
        title: t("presenter.profileChangeAnswered.title"),
        message: t("presenter.profileChangeAnswered.message", { name: str(p.personName) }),
      };
    default:
      return {
        // An unknown type shows its own code, humanised — there is no text for it to translate.
        title: n.type.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
        message: "",
      };
  }
};
