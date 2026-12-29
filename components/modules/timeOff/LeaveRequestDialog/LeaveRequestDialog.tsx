"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { TimeOffRequest } from "@/models/timeOff/TimeOffRequest";
import type { EmployeeTimeOffBalance } from "@/models/timeOff/EmployeeTimeOffBalance";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft01Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { InlineAlert } from "@/components/desact/alert";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";
import { LeaveNote } from "./LeaveNote";
import { StepList, type StepListState, type StepListStep, type StepListTone } from "@/components/ui/StepList";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { PayLine } from "@/components/modules/timeOff/PayLine";
import { BusyDaysNote } from "@/components/modules/timeOff/BusyDaysNote";
import { busySpells } from "@/components/modules/timeOff/lib/busyDays";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { cn } from "@/lib/cn";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showSuccess } from "@/lib/errors/errorToast";
import { fallbackErrorMessage, messageForError } from "@/lib/errors/errorMessages";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import type { TimeOffDecisionContext, TimeOffPolicy } from "@/models/timeOff";
import { TimeOffRequestStatus, type TimeOffApprovalStepDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import { nonWorkingDayTest, expandSpanToDays } from "@/components/modules/calendar/lib/dateRange";
import { useUserPublicHolidays } from "@/components/modules/calendar/hooks/useUserPublicHolidays";
import { RequestTimeOffModal } from "@/components/modules/calendar/components/UserTimeOffBalances/RequestTimeOffModal";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import { useApproveLeave } from "@/components/modules/timeOff/lib/useApproveLeave";
import { acceptedOf, isAgainstPolicy, shortOf } from "@/components/modules/timeOff/lib/brokenRules";
import { AgainstPolicyBlock } from "@/components/modules/timeOff/AgainstPolicy";
import { useCancelTimeOffRequest } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useCancelTimeOffRequest";
import { useDecideCancellation } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useDecideCancellation";
import { useInvalidateNotifications } from "@/components/modules/notifications/hooks/useNotifications";
import { DecideAnywayControls } from "@/components/modules/timeOff/DecideAnywayControls";
import { DeclineLeaveDialog } from "@/components/modules/timeOff/DeclineLeaveDialog";
import { backOn } from "@/components/modules/timeOff/lib/leaveDays";
import { balanceUnit, lengthOf, requestUnitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { timeOffDecisionQueryKey, useLeaveRequestContext } from "@/components/modules/timeOff/lib/requestQuery";
import { LeaveBalanceRow, SplitBalanceRow } from "@/components/modules/timeOff/LeaveBalanceRow";
import { LeaveDays } from "@/components/modules/timeOff/LeaveMonthGrid";
import { useUser } from "@/components/hooks/useUser/useUser";
import { CancelLeaveRequestDialog } from "@/components/modules/timeOff/CancelLeaveRequestDialog";
import { useCancelOwnRequest } from "@/components/modules/timeOff/lib/useCancelOwnRequest";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { isOverdueRequest } from "@/components/modules/timeOff/lib/overdue";
import { backAfter, isPartDayLeave } from "@/components/modules/timeOff/lib/dayParts";
import { displayName, givenName, initialsOf } from "@/models/user/personName";

type StatusKey = "status.pending" | "status.approved" | "status.cancellationPending" | "status.rejected" | "status.cancelled";

const STATUS: Record<TimeOffRequestStatus, { tone: StatusTone; key: StatusKey }> = {
  [TimeOffRequestStatus.Pending]: { tone: "pending", key: "status.pending" },
  [TimeOffRequestStatus.Approved]: { tone: "approved", key: "status.approved" },
  [TimeOffRequestStatus.CancellationPending]: { tone: "pending", key: "status.cancellationPending" },
  [TimeOffRequestStatus.Rejected]: { tone: "declined", key: "status.rejected" },
  [TimeOffRequestStatus.Cancelled]: { tone: "archived", key: "status.cancelled" },
};

const CHANGED_SETTINGS = [
  "countingMode", "minRequestUnit", "minDurationPerRequest", "maxDurationPerRequest",
  "minGapBetweenRequests", "allowPastRequests",
  "defaultNoticeDays", "certificateRequirementType", "paidFirstDays", "ruleBreaks",
] as const;
type ChangedSetting = (typeof CHANGED_SETTINGS)[number];
const isChangedSetting = (key: string): key is ChangedSetting => (CHANGED_SETTINGS as readonly string[]).includes(key);

/** One period's share of a request split over several, as its view draws it. */
export type SplitRow = { periodStart: string; periodEnd: string | null; amount: number; after: number; short: boolean };

/**
 * The shares of a filed request running over several periods, the starting one first, each with what is left of its own period after it:
 * while waiting, the available balance (the part is reserved); while its cancel is answered, the balance with the
 * part given back; otherwise the balance, which already counts it. Null inside one period or while a balance is unknown.
 */
export const splitRows = (input: {
  request: Pick<TimeOffRequest, "requestedAmount" | "laterParts">;
  balance: EmployeeTimeOffBalance | null;
  laterBalances?: EmployeeTimeOffBalance[];
  pending: boolean;
  answeringCancel: boolean;
}): SplitRow[] | null => {
  const { request, balance, laterBalances = [], pending, answeringCancel } = input;
  const later = request.laterParts ?? [];
  if (later.length === 0 || !balance || laterBalances.length !== later.length) return null;
  const row = (b: EmployeeTimeOffBalance, amount: number): SplitRow => {
    const after = pending
      ? b.availableBalance ?? b.currentBalance - amount
      : answeringCancel
        ? b.currentBalance + amount
        : b.currentBalance;
    return { periodStart: b.periodStart, periodEnd: b.periodEnd, amount, after, short: false };
  };
  const first = later.reduce((rest, part) => rest - part.amount, request.requestedAmount);
  return [row(balance, first), ...later.map((part, i) => row(laterBalances[i], part.amount))];
};

/** The status of a request as its pill says it ("Pending", "Declined", "Canceled"). */
export const useLeaveStatus = () => {
  const t = useTranslations("leave");
  return (status: TimeOffRequestStatus) => ({
    tone: STATUS[status].tone,
    label: t(STATUS[status].key),
  });
};

const Face: React.FC<{ name: string | null | undefined; url?: string | null; className: string }> = ({ name, url, className }) => (
  <Avatar className={className}>
    {url ? <AvatarImage src={url} alt="" /> : null}
    <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
  </Avatar>
);

type Props = {
  /** The request to show; null keeps the dialog closed. */
  requestId: string | null;
  onClose: () => void;
  /** Opened from All requests: a ‹ back to the list, top left. */
  onBack?: () => void;
};

/**
 * A time off request opened in full; the footer depends on the reader. No request page: it opens over any page via `LeaveRequestHost` (`?leaveRequest={id}`).
 */
export const LeaveRequestDialog: React.FC<Props> = ({ requestId, onClose, onBack }) => (
  <Dialog open={requestId !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent
      aria-describedby={undefined}
      frame="simple"
      className="sm:max-w-[680px]"
    >
      {requestId ? <LeaveRequestBody key={requestId} requestId={requestId} onClose={onClose} onBack={onBack} /> : null}
    </DialogContent>
  </Dialog>
);

const LeaveRequestBody: React.FC<{
  requestId: string;
  onClose: () => void;
  onBack?: () => void;
}> = ({ requestId, onClose, onBack }) => {
  const t = useTranslations("leave");
  const { format: formatDayAmount } = useDayAmount();
  const tCalendar = useTranslations("calendar");
  const shortDates = useShortDates();
  const spanText = useLeaveSpanText();
  const time = useTimeFormatter();
  const statusOf = useLeaveStatus();
  const queryClient = useQueryClient();
  const invalidateNotifications = useInvalidateNotifications();

  const context = useLeaveRequestContext(requestId);
  const { data: policies } = useTimeOffPolicies();
  const { userId: me, user: meUser } = useCurrentUser();
  const { company } = useCompanyData();
  const isNonWorking = React.useMemo(() => nonWorkingDayTest(company?.workingDays), [company?.workingDays]);
  const requesterId = context.data?.request.userId ?? "";
  const { data: holidayRows, error: holidaysError } = useUserPublicHolidays({ userId: requesterId });
  const tHolidays = useTranslations("holidays.person");
  const holidays = React.useMemo(
    () => new Set((holidayRows ?? []).flatMap((h) => expandSpanToDays(h.holidayDate, h.endDate))),
    [holidayRows],
  );

  const today = useCompanyToday();
  const invalidateLeave = useInvalidateLeave();
  const approveLeave = useApproveLeave();
  const cancelOwnRequest = useCancelOwnRequest();
  const cancel = useCancelTimeOffRequest();
  const decideCancellation = useDecideCancellation();
  const [error, setError] = React.useState<string | null>(null);
  const [holding, setHolding] = React.useState(false);
  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [declineOpen, setDeclineOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);

  // A request declined over its chain has no declined step: the person is then read by id.
  const declined = context.data?.request.status === TimeOffRequestStatus.Rejected ? context.data : null;
  const declinedStepName = declined
    ? [...declined.steps].reverse().find((s) => s.state === "DECLINED")?.decidedByName ?? null
    : null;
  const rejecterId = declined && !declinedStepName && declined.request.rejectedBy !== me ? declined.request.rejectedBy ?? "" : "";
  const { data: rejecter } = useUser(rejecterId);
  const { data: requester } = useUser(requesterId);
  const { data: approver } = useUser(context.data?.request.approvedBy ?? "");
  // The approver an administrator would decide instead of; the step carries only the whole name.
  const waitingStep = context.data?.canDecideAnyway ? context.data.steps.find((s) => s.state === "NOW") : undefined;
  const { data: waitingApprover } = useUser(waitingStep?.reassignedToUserId ?? waitingStep?.askedUserId ?? "");

  if (context.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <DialogTitle className="sr-only">{t("month.open")}</DialogTitle>
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (context.error || !context.data) {
    return (
      <>
        <DialogTitle className="sr-only">{t("full.loadError")}</DialogTitle>
        <ErrorState compact error={context.error} title={t("full.loadError")} onRetry={() => void context.refetch()} />
      </>
    );
  }

  const data = context.data;
  const { request, requesterName, balance, laterBalances, awaitingYou, canDecideAnyway, steps, workingDays, chain } = data;
  const policy = (policies ?? []).find((p) => p.id === request.policyId);
  const unit = request.countingMode ? requestUnitOf(policy, request.countingMode) : requestUnitOf(policy, workingDays ? "WORKING_DAYS" : null);
  const bUnit = balanceUnit(unit);
  const own = me === request.userId;
  // The whole name until the person is read: its first word is not always what they go by.
  const firstName = (requester ? givenName(requester) : "") || requesterName;
  const pending = request.status === TimeOffRequestStatus.Pending;
  const approved = request.status === TimeOffRequestStatus.Approved;
  const cancellationPending = request.status === TimeOffRequestStatus.CancellationPending;
  const answeringCancel = cancellationPending && data.canAnswerCancellation;
  const busy = holding || cancel.isPending || decideCancellation.isPending;
  const range = {
    start: request.startDate, end: request.endDate, startPart: request.startPart, endPart: request.endPart,
    fromHour: request.fromHour, toHour: request.toHour,
  };
  // A leave ending on a first half is back the same day.
  const back = backAfter(spanOf(request), (endISO) => backOn(endISO, isNonWorking, holidays));
  const unlimited = policy?.unlimitedQuota ?? false;
  // A chain of several, as an approver sees it, takes the status block's place.
  const showsSteps = !own && pending && steps.length > 1;

  // The badge stays Approved while its approver answers a cancel ask; the person who asked sees their ask.
  // Overdue is said to those who answer, not to the person left waiting.
  const overdue = !own && isOverdueRequest(request, today);
  const status: { tone: StatusTone; label: string } = overdue
    ? { tone: "declined", label: t("status.overdue") }
    : statusOf(answeringCancel ? TimeOffRequestStatus.Approved : request.status);

  // A waiting request is not in the balance: left after = balance minus every waiting request, this one included
  // (`availableBalance`). An approved one is already counted.
  const brokenRules = data.brokenRules ?? [];
  const shortRule = pending ? shortOf(brokenRules) : undefined;
  const leftAfter = shortRule && !shortRule.periodStart
    // The figure the sentence on top is about, whatever was asked for since.
    ? (shortRule.available ?? 0) - (shortRule.actual ?? 0)
    : balance
    ? pending
      ? balance.availableBalance ?? balance.currentBalance - request.requestedAmount
      : answeringCancel
        ? balance.currentBalance + request.requestedAmount
        : balance.currentBalance
    : undefined;
  // Other waiting requests can already have taken the balance below zero; the note says so rather than a bare size.
  const leftBefore = (value: number) => lengthOf(t, value, bUnit, value < 0 ? "−" : "");
  // Over several periods the request is a part on each one's own balance.
  const periodParts = splitRows({ request, balance, laterBalances, pending, answeringCancel });
  const against = pending && isAgainstPolicy(data);

  const refresh = async () => {
    invalidateNotifications();
    await queryClient.invalidateQueries({ queryKey: timeOffDecisionQueryKey(requestId) });
  };

  const run = async (act: () => Promise<unknown>, toast?: string) => {
    setError(null);
    try {
      await act();
      await refresh();
      if (toast) showSuccess(toast);
      onClose();
    } catch (e) {
      setError(messageForError(e));
    }
  };

  const hold = async (send: (refusal: Pick<Parameters<typeof holdWithUndo>[0], "quietRefusal" | "onRefused">) => Promise<boolean>) => {
    setError(null);
    setHolding(true);
    try {
      const held = await send({
        quietRefusal: true,
        onRefused: (result) => setError(result.errorMessage ?? fallbackErrorMessage()),
      });
      if (held) onClose();
    } finally {
      setHolding(false);
    }
  };

  // The backend decides whether it is an ask or takes effect at once, and the toast says which.
  const askToCancel = async () => {
    setError(null);
    try {
      await cancel.mutateAsync({ requestId: request.id, userId: request.userId, cancellationReason: null });
      await refresh();
      const after = await queryClient.fetchQuery<TimeOffDecisionContext>({ queryKey: timeOffDecisionQueryKey(requestId) })
        .catch(() => null);
      showSuccess(after?.request.status === TimeOffRequestStatus.Cancelled ? t("full.timeOffCanceled") : t("full.cancelAsked"));
      onClose();
    } catch (e) {
      setError(messageForError(e));
    }
  };

  const approvedNames = chain?.approvedByNames?.length
    ? chain.approvedByNames.join(", ")
    : ([...steps].reverse().find((s) => s.signed)?.decidedByName ?? null);
  const approvedCount = chain && chain.required > 1 ? t("full.approvedCount", { approved: chain.approved, total: chain.required }) : null;

  // A system cancellation keeps a code, not a sentence, so it reads in the reader's language.
  const cancellationWhy = request.cancellationCause
    ? t("full.cancellationCause", { cause: request.cancellationCause })
    : request.cancellationReason;

  const statusBlock = (() => {
    if (answeringCancel) {
      return {
        tone: "pending",
        face: <Face name={requesterName} url={requester?.avatarUrl} className="size-9" />,
        title: t("full.asksToCancel", { name: firstName ?? "" }),
        sub: t("full.daysGoBack", {
          count: request.requestedAmount,
          length: lengthOf(t, request.requestedAmount, bUnit),
          name: firstName ?? "",
        }),
      };
    }
    if (pending && awaitingYou) {
      return { tone: "pending", face: <Face name={meUser ? displayName(meUser) : null} url={meUser?.avatarUrl} className="size-9" />,
        title: t("full.waitingForYou"), sub: t("full.youApprove", { name: firstName ?? "" }) };
    }
    if (pending) {
      const ordered = chain?.ordered ?? true;
      const now = steps.filter((s) => s.state === "NOW");
      const waitingFor = [...new Set(now.map(askedOf).filter(Boolean))].join(", ");
      const signedBy = [...new Set(steps.filter((s) => s.signed).map((s) => s.decidedByName).filter(Boolean))].join(", ");
      const next = ordered ? steps.find((s) => s.state === "NOT_YET") : undefined;
      const nextName = next ? askedOf(next) : null;
      const several = steps.length > 1 && now.length > 0;
      const sub = [
        several && ordered ? t("full.stepOf", { step: steps.indexOf(now[0]) + 1, total: steps.length }) : several ? approvedCount : null,
        several && signedBy ? t("full.someApproved", { name: signedBy }) : null,
        several && nextName ? t("full.thenNext", { name: nextName }) : null,
      ].filter(Boolean).join(" · ");
      return { tone: "pending", face: <ClockFace />,
        title: waitingFor ? t("full.waitingFor", { name: waitingFor }) : t("full.waitingForApproval"), sub: sub || null };
    }
    if (approved || (cancellationPending && !own)) {
      const at = request.approvedAt
        ? t("full.at", { date: shortDates.date(request.approvedAt, { weekday: true }), time: time(request.approvedAt) })
        : null;
      return { tone: "approved", face: approvedNames && !approvedNames.includes(",") ? <Face name={approvedNames} url={approver?.avatarUrl} className="size-9" /> : null,
        title: approvedNames ? t("full.approvedBy", { name: approvedNames }) : t("full.approved"), sub: at };
    }
    if (request.status === TimeOffRequestStatus.Rejected) {
      const byName = declinedStepName
        ?? (request.rejectedBy && request.rejectedBy === me && meUser ? displayName(meUser) : null)
        ?? (rejecter ? displayName(rejecter) || null : null);
      return {
        tone: "declined",
        face: null,
        title: byName ? t("full.declinedBy", { name: byName }) : t("full.declined"),
        sub: request.rejectionReason ? t("full.comment", { text: request.rejectionReason }) : null,
      };
    }
    if (request.removed) {
      return { tone: "archived", face: null, title: t("full.removed"), sub: cancellationWhy };
    }
    if (request.status === TimeOffRequestStatus.Cancelled && request.cancellationCause) {
      return { tone: "archived", face: null, title: t("full.cancelledBySystem"), sub: cancellationWhy };
    }
    if (cancellationPending) {
      return { tone: "pending", face: <ClockFace />, title: t("full.cancellationRequested"), sub: request.cancellationReason };
    }
    return null;
  })();

  const counted = pending || approved || cancellationPending;
  const changedSettings = counted
    ? (data.settingsChangedSince ?? []).filter(isChangedSetting).map((key) => t(`full.settings.${key}`))
    : [];
  const bubble = answeringCancel ? request.cancellationReason || request.reason : request.reason;

  const edit = data.canEdit ? () => setEditOpen(true) : undefined;
  const editButton = (variant: "secondary" | "ghost") => edit ? (
    <Button type="button" variant={variant} disabled={busy} onClick={edit}>{t("full.editDates")}</Button>
  ) : null;

  const footer = (() => {
    if (pending && awaitingYou) {
      return (
        <span className="ml-auto flex items-center gap-2">
          {editButton("ghost")}
          <Button type="button" variant="secondary" disabled={busy} onClick={() => setDeclineOpen(true)}>
            {t("full.decline")}
          </Button>
          <Button type="button" variant="approve" loading={holding}
                  onClick={() => void hold((refusal) => approveLeave(
                    { requestId: request.id, version: request.version, ...acceptedOf(data), name: firstName },
                    { alsoInvalidate: refresh, ...refusal },
                  ))}>
            {against ? t("full.approveAnyway") : t("full.approve")}
          </Button>
        </span>
      );
    }
    if (answeringCancel) {
      return (
        <span className="ml-auto flex items-center gap-2">
          <Button type="button" variant="secondary" disabled={busy}
                  onClick={() => void run(() => decideCancellation.mutateAsync({
                    requestId: request.id, userId: request.userId, decision: "DECLINE" }))}>
            {t("full.keepIt")}
          </Button>
          <Button type="button" variant="destructive-confirm" loading={holding} disabled={decideCancellation.isPending}
                  onClick={() => void hold((refusal) => holdWithUndo({
                    kind: "TIME_OFF_CANCELLATION_CONFIRM",
                    targetId: request.id,
                    message: t("full.timeOffCanceled"),
                    invalidate: () => Promise.all([invalidateLeave(), refresh()]),
                    ...refusal,
                  }))}>
            {t("full.cancelTimeOff")}
          </Button>
        </span>
      );
    }
    if (data.canWithdrawCancellation) {
      return (
        <Button type="button" variant="secondary" className="ml-auto" loading={decideCancellation.isPending}
                onClick={() => void run(() => decideCancellation.mutateAsync({
                  requestId: request.id, userId: request.userId, decision: "WITHDRAW" }), t("full.cancelTakenBack"))}>
          {t("full.keepTimeOff")}
        </Button>
      );
    }
    if (canDecideAnyway) {
      // The approver's footer for an administrator who is not the approver, naming the one waited on.
      const waitingName = waitingStep ? waitingStep.reassignedToName ?? waitingStep.askedUserName : null;
      return (
        <DecideAnywayControls
          requestId={request.id}
          target={{ version: request.version, startDate: request.startDate, endDate: request.endDate, startPart: request.startPart, endPart: request.endPart, fromHour: request.fromHour, toHour: request.toHour, policyName: policy?.name, policyColor: policy?.color, firstName }}
          waitingOn={(waitingApprover ? givenName(waitingApprover) : "") || waitingName}
          againstPolicy={against}
          onEdit={edit}
          onError={setError}
          onDecided={async () => {
            await refresh();
            onClose();
          }}
        />
      );
    }
    if (!data.cancel && !edit) return null;
    const label = pending ? t("full.cancelRequest")
      : data.cancel === "ASK" ? t("full.askToCancel")
        : data.cancel === "REMOVE" ? t("full.removeTimeOff") : t("full.cancelTimeOff");
    return (
      <>
        {data.cancel ? (
          <Button type="button" variant="ghost" className={cn("text-danger-text", edit ? "-ml-3.5" : "-mr-3.5 ml-auto")}
                  disabled={busy && !cancel.isPending && !holding} loading={cancel.isPending || holding}
                  onClick={() => {
                    if (own && pending) void hold((refusal) => cancelOwnRequest(request.id, { alsoInvalidate: refresh, ...refusal }));
                    else if (own && approved) void askToCancel();
                    else setCancelOpen(true);
                  }}>
            {label}
          </Button>
        ) : null}
        <span className="ml-auto empty:hidden">{editButton("secondary")}</span>
      </>
    );
  })();

  return (
    <>
      <div className="flex min-h-8 items-center gap-2.5 pr-8">
        {onBack ? (
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t("full.back")} onClick={onBack} className="-ml-2">
            <Icon icon={ArrowLeft01Icon} size="sm" />
          </Button>
        ) : null}
        <span className="flex min-w-0 items-center gap-2 text-body font-medium text-secondary">
          <PolicyMarker color={policy?.color} />
          <span className="truncate">{policy?.name ?? tCalendar("balances.fallbackName")}</span>
        </span>
        <StatusBadge status={status.tone} label={status.label} />
        <span className="truncate text-label font-normal text-tertiary">
          {answeringCancel && request.approvedAt
            ? t("full.approvedOn", { date: shortDates.date(request.approvedAt, { weekday: true }) })
            : t("full.requested", { date: shortDates.date(request.createdAt, { weekday: true }) })}
        </span>
      </div>

      <DialogTitle className="mt-6 font-heading text-leave-dates text-primary">
        {spanText(spanOf(request), { weekday: true })}
      </DialogTitle>
      {isPartDayLeave(spanOf(request)) ? null : (
        <p className="mt-1 text-card-title font-normal text-secondary">
          {t("full.backOn", { date: shortDates.date(back, { weekday: true }) })}
        </p>
      )}

      {counted && brokenRules.length > 0 ? (
        <AgainstPolicyBlock
          className="mt-4"
          rules={brokenRules}
          name={own ? null : firstName}
          policy={data.policyName ?? policy?.name ?? tCalendar("balances.fallbackName")}
          answered={!pending}
        />
      ) : null}

      {showsSteps ? (
        <ApprovalSteps data={data} me={me} meName={meUser ? displayName(meUser) : null} meAvatar={meUser?.avatarUrl} />
      ) : statusBlock && !(against && awaitingYou) ? (
        <div
          className={cn(
            "flex items-center gap-3 rounded-card px-4 py-3",
            counted && brokenRules.length > 0 ? "mt-3" : "mt-8",
            statusBlock.tone === "pending" && "bg-status-pending-bg/50",
            statusBlock.tone === "approved" && "bg-status-approved-bg/50",
            statusBlock.tone === "declined" && "bg-status-declined-bg/50",
            statusBlock.tone === "archived" && "bg-mist",
          )}
        >
          {statusBlock.face}
          <span className="flex min-w-0 flex-col">
            <span className="text-body font-medium text-primary">{statusBlock.title}</span>
            {statusBlock.sub ? <span className="text-label font-normal text-secondary">{statusBlock.sub}</span> : null}
          </span>
        </div>
      ) : null}

      <div className="mt-4">
        <LeaveDays range={range} holidays={holidays} isNonWorking={isNonWorking} />
        {holidaysError ? (
          <InlineAlert tone="declined" className="mt-2">{tHolidays("notMarked")}</InlineAlert>
        ) : null}
      </div>

      {counted && periodParts ? (
        <SplitBalanceRow
          className="mt-3"
          change={answeringCancel
            ? t("full.changeBack", { length: lengthOf(t, request.requestedAmount, unit, "+") })
            : lengthOf(t, request.requestedAmount, unit, "−")}
          current={periodParts[0]}
          later={periodParts.slice(1)}
          unit={unit}
          noLimit={unlimited ? t("noLimit") : undefined}
        />
      ) : counted ? (
        <LeaveBalanceRow
          className="mt-3"
          change={answeringCancel
            ? t("full.changeBack", { length: lengthOf(t, request.requestedAmount, unit, "+") })
            : lengthOf(t, request.requestedAmount, unit, "−")}
          note={against && !unlimited && leftAfter !== undefined
            ? own
              ? t("full.youHave", { length: leftBefore(leftAfter! + request.requestedAmount) })
              : t("full.hasLeft", { name: firstName ?? "", length: leftBefore(leftAfter! + request.requestedAmount) })
            : undefined}
          noLimit={unlimited ? t("noLimit") : undefined}
          value={leftAfter !== undefined ? (leftAfter < 0 ? `−${formatDayAmount(-leftAfter)}` : formatDayAmount(leftAfter)) : undefined}
          unit={leftAfter !== undefined
            ? leftAfter < 0
              ? t("unitWord", { unit: bUnit, count: Math.abs(leftAfter) })
              : t("leftAfter", { unit: bUnit, count: leftAfter })
            : undefined}
        />
      ) : null}

      {data.note ? (
        <LeaveNote
          note={data.note}
          userId={request.userId}
          own={own}
          firstName={firstName ?? ""}
          policyName={policy?.name ?? tCalendar("balances.fallbackName")}
        />
      ) : null}
      {data.unpaidFrom ? (
        <PayLine className="mt-2" unpaidFrom={data.unpaidFrom} startDate={request.startDate} />
      ) : null}

      {busySpells(data.busyDays ?? []).map((spell) => (
        <BusyDaysNote key={`${spell.name}-${spell.group ?? ""}-${spell.closed}`} spell={spell} forDecider />
      ))}

      {changedSettings.length > 0 ? (
        <p className="mt-3 text-label font-normal text-secondary">
          {t("full.filedUnder", { settings: changedSettings.join(", ") })}
        </p>
      ) : null}

      {bubble ? (
        <div className="mt-4 flex items-start gap-3">
          <Face name={requesterName} url={requester?.avatarUrl} className="size-7" />
          <p className="rounded-card bg-mist px-3 py-2 text-body whitespace-pre-line text-primary">{bubble}</p>
        </div>
      ) : null}

      <FormError message={error} className="mt-4" />

      {footer ? <div className="mt-8 flex flex-wrap items-center gap-2">{footer}</div> : null}

      <CancelLeaveRequestDialog
        request={cancelOpen ? request : null}
        policy={policy}
        own={own}
        firstName={firstName}
        workingDays={unit === "working"}
        kind={pending ? "request" : request.endDate < today ? "past" : request.startDate <= today ? "running" : "agreed"}
        onClose={() => setCancelOpen(false)}
        onCanceled={() => {
          void queryClient.invalidateQueries({ queryKey: timeOffDecisionQueryKey(requestId) });
          onClose();
        }}
      />
      <DeclineLeaveDialog
        target={declineOpen
          ? { requestId: request.id, version: request.version, startDate: request.startDate, endDate: request.endDate,
              startPart: request.startPart, endPart: request.endPart, fromHour: request.fromHour, toHour: request.toHour,
              policyName: policy?.name, policyColor: policy?.color, firstName }
          : null}
        onClose={() => setDeclineOpen(false)}
        onDeclined={async () => {
          await queryClient.invalidateQueries({ queryKey: timeOffDecisionQueryKey(requestId) });
          onClose();
        }}
      />
      {editOpen ? (
        <EditDates
          request={request}
          policies={policies ?? []}
          mayRequestApprovals={data.canRequestApprovals}
          forName={own ? undefined : requesterName ?? undefined}
          onClose={() => {
            setEditOpen(false);
            void queryClient.invalidateQueries({ queryKey: timeOffDecisionQueryKey(requestId) });
          }}
        />
      ) : null}
    </>
  );
};

/** "Edit dates": the request window, filled in with the request, over it. */
const EditDates: React.FC<{
  request: TimeOffDecisionContext["request"];
  policies: TimeOffPolicy[];
  mayRequestApprovals?: boolean;
  /** Whose leave it is, when it is not the reader's own. */
  forName?: string;
  onClose: () => void;
}> = ({ request, policies, mayRequestApprovals, forName, onClose }) => {
  const t = useTranslations("leave");
  const { data: balances, error, refetch } = useEmployeeTimeOffBalancesByUser({ userId: request.userId });
  const policyMap = React.useMemo(() => new Map(policies.map((p) => [p.id, p])), [policies]);
  if (!balances) {
    return (
      <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
        <DialogContent frame="simple" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t("request.editTitle")}</DialogTitle>
          </DialogHeader>
          {error ? (
            <ErrorState compact error={error} onRetry={() => void refetch()} />
          ) : (
            <div className="mt-5 flex flex-col gap-4">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <RequestTimeOffModal
      isOpen
      userId={request.userId}
      balances={balances}
      policyMap={policyMap}
      editing={request}
      mayRequestApprovals={mayRequestApprovals}
      forName={forName}
      onCloseAction={onClose}
    />
  );
};

const MARK: Record<NonNullable<TimeOffApprovalStepDTO["state"]>, StepListState> = {
  DONE: "done",
  NOW: "now",
  NOT_YET: "next",
  DECLINED: "declined",
  SKIPPED: "skipped",
};

/**
 * Who approves: done is a tick; the step waiting now in the accent; the rest grey. A step never needed (the chain
 * finished without it) is a grey dot.
 */
const ApprovalSteps: React.FC<{
  data: TimeOffDecisionContext;
  me: string | null | undefined;
  meName: string | null;
  meAvatar?: string | null;
}> = ({ data, me, meName, meAvatar }) => {
  const t = useTranslations("leave");
  const shortDates = useShortDates();
  const { steps, chain, awaitingYou } = data;
  const ordered = chain?.ordered ?? true;
  const total = chain?.total ?? steps.length;
  const required = chain?.required ?? total;
  const done = chain?.approved ?? steps.filter((s) => s.signed).length;

  const items: StepListStep[] = steps.map((step) => {
    const state: StepListState = step.state ? MARK[step.state] : step.signed ? "done" : "next";
    const asked = step.reassignedToUserId ?? step.askedUserId;
    const mine = state === "now" && asked !== null && asked === me;
    const name = state === "done" || state === "declined"
      ? step.decidedByName ?? step.askedUserName
      : step.reassignedToName ?? step.askedUserName;
    // The approver's job title when the server sends one; otherwise the administrators' role, or "Manager".
    const role = step.approverJobTitle
      ? step.approverJobTitle
      : step.askedReason === "FALLBACK" && step.askedRoleName
        ? step.askedRoleName
        : step.approverType === "MANAGER" ? t("full.steps.manager")
        : step.approverType === "MANAGERS_MANAGER" ? t("full.steps.managersManager")
        : step.approverType === "DEPARTMENT_LEAD" ? t("full.steps.departmentLead")
        : step.approverType === "TEAM_LEAD" ? t("full.steps.teamLead") : null;
    const when = step.decidedAt ? shortDates.date(step.decidedAt, { weekday: true }) : "";
    const [status, tone]: [string, StepListTone] =
      state === "done" ? [t("full.steps.approved", { date: when }), "approved"]
        : state === "declined" ? [t("full.steps.declined", { date: when }), "declined"]
          : state === "now" ? (mine ? [t("full.steps.waitingForYou"), "pending"] : [t("full.steps.waiting"), "neutral"])
            : state === "skipped" ? [t("full.steps.notNeeded"), "neutral"]
              : [awaitingYou && ordered ? t("full.steps.afterYou") : t("full.steps.waiting"), "neutral"];
    return {
      key: String(step.approvalOrder),
      state,
      number: step.approvalOrder,
      people: [{
        key: `${step.approvalOrder}:${asked ?? 0}`,
        avatar: <Face name={mine ? meName : name} url={mine ? meAvatar : null} className="size-6 text-hint" />,
        name: mine ? t("full.steps.you") : name ?? t("full.steps.nobody"),
        status: role ? t("full.steps.line", { role, status }) : status,
        statusTone: tone,
      }],
    };
  });

  return (
    <StepList
      className="mt-8"
      label={ordered ? t("full.steps.whoApproves") : t("full.steps.anyOf", { required, total })}
      // Any N of M has no "of": the count alone is shown, "1 approved".
      summary={ordered ? t("full.approvedCount", { approved: done, total }) : t("full.approvedSoFar", { approved: done })}
      ordered={ordered}
      steps={items}
    />
  );
};

/** Whom a step waits for: the person it was handed to, else whoever was asked, else the role that answers. */
const askedOf = (step: TimeOffDecisionContext["steps"][number]): string | null =>
  step.reassignedToName ?? step.askedUserName ?? step.askedRoleName;

/** In place of a face when nobody is named. */
const ClockFace: React.FC = () => (
  <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-card text-status-pending-icon">
    <Icon icon={Clock01Icon} size="sm" />
  </span>
);
