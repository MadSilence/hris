"use client";
import { asHourOfDay, asTimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { cn } from "@/lib/cn";
import type { Notification } from "@/models/notifications";
import { AgainstPolicyLine } from "@/components/modules/timeOff/AgainstPolicy";
import { useDecideCancellation } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useDecideCancellation";
import { useInvalidateNotifications } from "@/components/modules/notifications/hooks/useNotifications";
import { useMarkNotificationRead } from "@/components/modules/notifications/hooks/useNotificationMutations";
import { showError } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useInvalidateLeaveAnswer } from "@/components/modules/timeOff/lib/useInvalidateLeaveAnswer";
import { useApproveLeave } from "@/components/modules/timeOff/lib/useApproveLeave";
import { TASK_SOURCE_TYPES, TaskSourceActions } from "@/components/modules/notifications/components/TaskSourceActions";
import { DeclineLeaveDialog } from "@/components/modules/timeOff/DeclineLeaveDialog";

type OutcomeKey =
  | "actions.outcomes.approved"
  | "actions.outcomes.approvedByYou"
  | "actions.outcomes.movedOn"
  | "actions.outcomes.rejected"
  | "actions.outcomes.cancelled"
  | "actions.outcomes.cancellationApproved"
  | "actions.outcomes.leaveStays"
  | "actions.outcomes.replaced";

type Outcome = { labelKey: OutcomeKey; className: string };

const GREEN = "text-status-approved-text";
const RED = "text-danger-text";
const MUTED = "text-tertiary";

const REPLACED: Outcome = { labelKey: "actions.outcomes.replaced", className: MUTED };

/**
 * What a closed question reads as, per question. A request back in `APPROVED` after a cancellation was asked
 * was declined, taken back by the person or never answered: the status does not say which, so neither does the line.
 */
const APPROVAL_OUTCOMES: Record<string, Outcome> = {
  APPROVED: { labelKey: "actions.outcomes.approved", className: GREEN },
  // This approver has signed; the request still waits for the rest of its chain. The backend answers
  // it per recipient, so the next approver's copy of the same request still offers the buttons.
  APPROVED_BY_YOU: { labelKey: "actions.outcomes.approvedByYou", className: GREEN },
  // The chain changed: the request waits on somebody else now.
  MOVED_ON: { labelKey: "actions.outcomes.movedOn", className: MUTED },
  CANCELLATION_PENDING: { labelKey: "actions.outcomes.approved", className: GREEN },
  REJECTED: { labelKey: "actions.outcomes.rejected", className: RED },
  CANCELLED: { labelKey: "actions.outcomes.cancelled", className: MUTED },
  REPLACED,
};

const CANCELLATION_OUTCOMES: Record<string, Outcome> = {
  CANCELLED: { labelKey: "actions.outcomes.cancellationApproved", className: GREEN },
  APPROVED: { labelKey: "actions.outcomes.leaveStays", className: MUTED },
  REPLACED,
};

const ACTIONABLE_TYPES = new Set(["TIMEOFF_APPROVAL_REQUESTED", "TIMEOFF_REQUEST_UNANSWERED", "TIMEOFF_CANCELLATION_REQUESTED"]);

/**
 * The type-specific controls of an actionable notification, gated by the live source status; once the source is no
 * longer open, the outcome instead. The one place the generic inbox couples to a domain: a new actionable type adds
 * a branch here. Answering from the inbox also marks it read, so the inbox does not claim something is still to do.
 */
export const NotificationActions: FC<{ notification: Notification }> = ({ notification }) => {
  const t = useTranslations("notifications");
  const invalidateNotifications = useInvalidateNotifications();
  const markRead = useMarkNotificationRead();
  const invalidateLeave = useInvalidateLeaveAnswer();
  const approveLeave = useApproveLeave();
  const decideCancellation = useDecideCancellation();

  const [declining, setDeclining] = useState(false);
  const [holding, setHolding] = useState(false);
  // Approved here and held on the server: the outcome stands in for the buttons until the inbox reads it itself.
  const [approved, setApproved] = useState(false);

  // A task, a signing, a review step: the line goes quiet when done, and one-click answers are given in place.
  if (notification.source && TASK_SOURCE_TYPES.has(notification.source.type)) {
    return <TaskSourceActions notification={notification} />;
  }

  const source = notification.source;
  if (!ACTIONABLE_TYPES.has(notification.type) || !source) {
    return null;
  }

  const isCancellation = notification.type === "TIMEOFF_CANCELLATION_REQUESTED";

  // Resolved (no longer open) → show the outcome, not the controls.
  if (!source.open || approved) {
    const outcomes = isCancellation ? CANCELLATION_OUTCOMES : APPROVAL_OUTCOMES;
    const outcome = source.open ? outcomes[isCancellation ? "CANCELLED" : "APPROVED"] : outcomes[source.status ?? ""];
    if (!outcome) return null;
    return <p className={cn("mt-2 text-hint font-medium", outcome.className)}>{t(outcome.labelKey)}</p>;
  }

  const busy = holding || decideCancellation.isPending;

  const answered = () => {
    invalidateNotifications();
    if (!notification.read) markRead.mutate(notification.id);
  };

  const run = async (act: () => Promise<unknown>) => {
    try {
      await act();
      answered();
      return true;
    } catch (error) {
      showError(error);
      // A refusal here nearly always means the question moved on without this copy — somebody else
      // decided first. Re-reading the inbox replaces the stale buttons with what actually happened,
      // instead of leaving Approve on screen to be refused again.
      invalidateNotifications();
      return false;
    }
  };

  /** Held, as on Home: the requester hears of it once Undo has passed. */
  const hold = async (send: (undone: { onUndone: () => void; onSettled: () => void }) => Promise<boolean>) => {
    setHolding(true);
    const release = () => setApproved(false);
    const held = await send({ onUndone: release, onSettled: release });
    setHolding(false);
    if (!held) {
      // Nearly always somebody else decided first: read again, the line says what happened.
      invalidateNotifications();
      return;
    }
    setApproved(true);
    if (!notification.read) markRead.mutate(notification.id);
  };

  const params = notification.params ?? {};
  const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);
  const requester = text(params.requesterGivenName) ?? text(params.requesterName);

  if (isCancellation) {
    const userId = String(notification.params?.requesterId ?? "");
    return (
      <div className="mt-3 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        <Button type="button"
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() => run(() => decideCancellation.mutateAsync({ requestId: source.id, userId, decision: "DECLINE" }))}
        >
          <Icon icon={Cancel01Icon} size="sm" />
          {t("actions.decline")}
        </Button>
        <Button type="button"
          variant="approve"
          size="sm"
          disabled={busy}
          onClick={() => void hold((undone) => holdWithUndo({
            kind: "TIME_OFF_CANCELLATION_CONFIRM",
            targetId: source.id,
            message: requester
              ? t("actions.cancellationApprovedFor", { name: requester })
              : t("actions.outcomes.cancellationApproved"),
            invalidate: () => Promise.all([invalidateLeave(), invalidateNotifications()]),
            ...undone,
          }))}
        >
          {t("actions.approveCancellation")}
        </Button>
      </div>
    );
  }

  // Decline is the shared window, as on the leave cards and Home: an optional comment, the toast
  // "Time off declined". It answers the notification only once the decline went through.

  // It breaks a rule of its policy: the backend says so live, beside the status; the button stays, says "anyway",
  // and a mark says why.
  const short = source.details?.shortBalance === true;
  const against = short || source.details?.againstPolicy === true;

  return (
    <div className="mt-3" onClick={(e) => e.stopPropagation()}>
      {against && <AgainstPolicyLine className="mb-2" />}
      <div className="flex items-center gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={() => setDeclining(true)} disabled={busy}>
          <Icon icon={Cancel01Icon} size="sm" />
          {t("actions.decline")}
        </Button>
        <Button type="button" variant="approve" size="sm" disabled={busy}
          onClick={() => void hold((undone) => approveLeave(
            { requestId: source.id, acceptShortBalance: short, acceptRuleBreaks: against, name: requester },
            { alsoInvalidate: invalidateNotifications, ...undone },
          ))}>
          {against ? t("actions.approveAnyway") : t("actions.approve")}
        </Button>
      </div>
      <DeclineLeaveDialog
        target={declining
          ? {
              requestId: source.id,
              startDate: text(params.startDate) ?? "",
              endDate: text(params.endDate) ?? text(params.startDate) ?? "",
              startPart: asTimeOffDayPart(text(params.startPart)),
              endPart: asTimeOffDayPart(text(params.endPart)),
              fromHour: asHourOfDay(String(params.fromHour ?? "")),
              toHour: asHourOfDay(String(params.toHour ?? "")),
              policyName: text(params.policyName),
              firstName: requester,
            }
          : null}
        onClose={() => setDeclining(false)}
        onDeclined={answered}
      />
    </div>
  );
};

export default NotificationActions;
