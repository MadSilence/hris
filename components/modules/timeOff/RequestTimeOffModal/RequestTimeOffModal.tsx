"use client";

import { dateToISO, isoToDate, useDateFormatter, localToday } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { useShortDates } from "@/lib/date";
import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { FieldError } from "@/components/desact/field-error";
import { Skeleton } from "@/components/desact/skeleton";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { Icon } from "@/components/desact/icon";
import { InlineAlert } from "@/components/desact/alert";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { leftOf, requestPeriods } from "@/components/modules/timeOff/lib/balances";
import { LEAVE_TEXT_MAX } from "@/components/modules/timeOff/lib/leaveText";
import { showSuccess } from "@/lib/errors/errorToast";
import { PayLine } from "@/components/modules/timeOff/PayLine";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";

import { useEditTimeOffRequest } from "@/components/modules/timeOff/requests/hooks/useEditTimeOffRequest";
import { useCheckFirstTimeOff } from "@/components/modules/home/hooks/useCheckFirstTimeOff";
import { RequestSent } from "./RequestSent";
import { useCreateTimeOffRequest } from "@/components/modules/timeOff/requests/hooks/useCreateTimeOffRequest";
import { useTimeOffRequestDuration } from "@/components/modules/timeOff/requests/hooks/useTimeOffRequestDuration";
import { useTimeOffRequestsByUser } from "@/components/modules/timeOff/requests/hooks/useTimeOffRequestsByUser";
import { useTimeOffApproverPreview } from "@/components/modules/timeOff/requests/hooks/useTimeOffApproverPreview";
import { TimeOffPolicyCountingMode, TimeOffPolicyStatus, TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { asTimeOffDayPart, TimeOffDayPart, TimeOffOverlapChoice, TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import type { EmployeeTimeOffBalance, TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { useUserPublicHolidays } from "@/components/modules/calendar/hooks/useUserPublicHolidays";
import { expandSpanToDays, nonWorkingDayTest } from "@/components/modules/calendar/lib/dateRange";
import { LeaveBalanceRow, SplitBalanceRow } from "@/components/modules/timeOff/LeaveBalanceRow";
import { AlsoOff } from "@/components/modules/timeOff/AlsoOff";
import { BusyDaysNote } from "@/components/modules/timeOff/BusyDaysNote";
import { busySpells } from "@/components/modules/timeOff/lib/busyDays";
import { useTimeOffBusyDays } from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/hooks/useTimeOffBusyTimes";
import { BookedDays } from "@/components/modules/timeOff/BookedDays";
import { LeaveMonthGrid } from "@/components/modules/timeOff/LeaveMonthGrid";
import { balanceUnit, lengthOf, unitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { DayPartToggle } from "@/components/modules/timeOff/DayPartToggle";
import {
  hasHalf,
  hasPart,
  hoursOf,
  keepDayParts,
  partsOffer,
  sentDayParts,
  WHOLE_DAYS,
  type DayParts,
} from "@/components/modules/timeOff/lib/dayParts";
import { isRuleRefusal } from "@/components/modules/timeOff/lib/brokenRules";
import { OutsidePolicyRows } from "@/components/modules/timeOff/AgainstPolicy";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { initialsOf } from "@/models/user/personName";

type Props = {
  isOpen: boolean;
  userId: string;
  balances: EmployeeTimeOffBalance[];
  policyMap: Map<string, TimeOffPolicy>;
  initialStartDate?: string;
  initialEndDate?: string;
  /** Whose leave this is, when it is not the reader's own — the title names them. */
  forName?: string;
  /** "Edit dates" on one's own waiting request: the window filled in with it, saved as an edit. */
  editing?: TimeOffRequest;
  /** An administrator changing agreed leave: whether to ask the approvers again is theirs to choose. */
  mayRequestApprovals?: boolean;
  /** A new request filled in ahead — a drafted one opened to change before it is sent. */
  draft?: { assignmentId: string; startPart?: string; endPart?: string; fromHour?: number; toHour?: number; reason?: string };
  /** The request is filed: whom it went to first, when anyone. */
  onSentAction?: (approverName: string | null) => void;
  onCloseAction: () => void;
};

const TAKES_NO_REQUESTS: readonly (string | undefined)[] = [TimeOffPolicyStatus.Off, TimeOffPolicyStatus.Archived];

const HOLDS_DAYS: readonly string[] = [
  TimeOffRequestStatus.Pending, TimeOffRequestStatus.Approved, TimeOffRequestStatus.CancellationPending,
];

/**
 * The request window. The submit button is never disabled — pressing it with nothing picked says so. The count is the
 * server's alone: figures shimmer until it answers, no calendar-day guess. Parts of a day only on a policy that offers
 * them; an edit always sends the parts it shows, as leaving them out makes them whole.
 */
export const RequestTimeOffModal: FC<Props> = ({
  isOpen,
  userId,
  balances,
  policyMap,
  initialStartDate,
  initialEndDate,
  forName,
  editing,
  mayRequestApprovals = false,
  draft,
  onSentAction,
  onCloseAction,
}) => {
  const t = useTranslations("leave");
  const { format: formatDayAmount, args: dayAmountArgs } = useDayAmount();
  const tCalendar = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  const createMutation = useCreateTimeOffRequest();
  const checkFirstTimeOff = useCheckFirstTimeOff();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const editMutation = useEditTimeOffRequest();
  const sending = createMutation.isPending || editMutation.isPending;
  const shortDates = useShortDates();
  const tTimeOff = useTranslations("timeOff");
  const tHolidays = useTranslations("holidays.person");
  const spanText = useLeaveSpanText();
  const { company } = useCompanyData();
  const { userId: me } = useCurrentUser();
  const forSomeoneElse = Boolean(me) && me !== userId;
  const today = useCompanyToday();
  const isNonWorking = useMemo(() => nonWorkingDayTest(company?.workingDays), [company?.workingDays]);
  const { data: holidayRows, error: holidaysError, refetch: refetchHolidays } = useUserPublicHolidays({ userId });
  const holidays = useMemo(
    () => new Map((holidayRows ?? []).flatMap((h) => expandSpanToDays(h.holidayDate, h.endDate).map((d) => [d, h.name] as const))),
    [holidayRows],
  );

  // Only policies that take requests, and the periods one could fall into — one row per policy; a VACATION policy first,
  // and so picked by default. A request being changed stays on the assignment it was filed under.
  const selectable = useMemo(() => {
    const editedPolicy = balances.find((b) => b.assignmentId === editing?.assignmentId)?.policyId;
    const open = balances.filter((b) =>
      b.policyId === editedPolicy
        ? b.assignmentId === editing?.assignmentId
        : !b.ended && !TAKES_NO_REQUESTS.includes(policyMap.get(b.policyId)?.status));
    const isVacation = (b: EmployeeTimeOffBalance) =>
      policyMap.get(b.policyId)?.leaveTypeCategory === LeaveTypeCategory.Vacation ? 0 : 1;
    return requestPeriods(open, today).sort((a, c) => isVacation(a) - isVacation(c));
  }, [balances, policyMap, editing?.assignmentId, today]);

  // Types the person has several policies of: the name alone does not tell which balance is meant.
  const severalOfType = useMemo(() => {
    const seen = new Map<string, number>();
    for (const b of selectable) {
      const type = policyMap.get(b.policyId)?.leaveTypeId;
      if (type) seen.set(type, (seen.get(type) ?? 0) + 1);
    }
    return new Set([...seen].filter(([, count]) => count > 1).map(([type]) => type));
  }, [selectable, policyMap]);
  const isOneOfSeveral = (b: EmployeeTimeOffBalance | undefined) =>
    severalOfType.has((b && policyMap.get(b.policyId)?.leaveTypeId) ?? "");

  const [assignmentId, setAssignmentId] = useState(
    editing?.assignmentId ??
      (draft && selectable.some((b) => b.assignmentId === draft.assignmentId) ? draft.assignmentId : undefined) ??
      // Nobody but the person knows which of several they mean.
      (isOneOfSeveral(selectable[0]) ? undefined : selectable[0]?.assignmentId) ??
      "",
  );
  const [startDate, setStartDate] = useState(editing?.startDate ?? initialStartDate ?? "");
  const [endDate, setEndDate] = useState(editing?.endDate ?? initialEndDate ?? initialStartDate ?? "");
  /** The first day is picked and the second is awaited — the band follows the pointer. */
  const [awaitingEnd, setAwaitingEnd] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [cursor, setCursor] = useState(() => {
    const first = editing?.startDate ?? initialStartDate;
    const d = first ? isoToDate(first) : localToday();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [reason, setReason] = useState(editing?.reason ?? draft?.reason ?? "");
  const [parts, setParts] = useState<DayParts>(() =>
    editing
      ? {
          startPart: editing.startPart ?? WHOLE_DAYS.startPart,
          endPart: editing.endPart ?? WHOLE_DAYS.endPart,
          ...hoursOf(editing),
        }
      : draft
        ? {
            startPart: asTimeOffDayPart(draft.startPart) ?? WHOLE_DAYS.startPart,
            endPart: asTimeOffDayPart(draft.endPart) ?? WHOLE_DAYS.endPart,
            ...(asTimeOffDayPart(draft.startPart) === TimeOffDayPart.Hours ? { fromHour: draft.fromHour, toHour: draft.toHour } : {}),
          }
        : WHOLE_DAYS,
  );
  const [requestApprovals, setRequestApprovals] = useState(false);
  const [notifyPerson, setNotifyPerson] = useState(false);
  const [onOverlap, setOnOverlap] = useState(TimeOffOverlapChoice.TakeOver);
  const { data: requests } = useTimeOffRequestsByUser({ userId });
  const taken = useMemo(
    () =>
      (requests ?? [])
        .filter((r) => HOLDS_DAYS.includes(r.status) && r.id !== editing?.id)
        .map((r) => {
          const leave = policyMap.get(r.policyId);
          const leaveName = leave?.name ?? tCalendar("balances.fallbackName");
          const pending = r.status === TimeOffRequestStatus.Pending;
          return {
            ...spanOf(r),
            color: leave?.color,
            pending,
            tip: {
              title: forName
                ? t("request.booked.tipFor", { name: forName, leave: leaveName })
                : t("request.booked.tip", { leave: leaveName }),
              detail: t("request.booked.tipDetail", {
                dates: shortDates.range(r.startDate, r.endDate, { weekday: true }),
                status: pending ? "PENDING" : "APPROVED",
              }),
            },
          };
        }),
    [requests, editing?.id, policyMap, forName, t, tCalendar, shortDates],
  );
  // The key names the colours on the month: the first approved and the first waiting leave's.
  const bookedKey = useMemo(
    () => ({
      approved: taken.find((b) => !b.pending)?.color ?? (taken.some((b) => !b.pending) ? "gray" : null),
      pending: taken.find((b) => b.pending)?.color ?? (taken.some((b) => b.pending) ? "gray" : null),
    }),
    [taken],
  );
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ policy?: string; dates?: string }>({});
  /** Set once the request has been filed and the coverage cap wants the person to know. */
  const [coverageWarning, setCoverageWarning] = useState<string[] | null>(null);
  // The draft as the window opened, so closing asks only when something was changed in it.
  const draftNow = JSON.stringify({ assignmentId, startDate, endDate, reason, parts, requestApprovals, notifyPerson });
  const [draftAtOpen] = useState(draftNow);
  const discard = useConfirmDiscard({
    // A filed request that came back with a coverage warning has nothing left to lose.
    dirty: coverageWarning === null && draftNow !== draftAtOpen,
    busy: sending,
    onClose: onCloseAction,
  });

  const selected = useMemo(
    () =>
      editing
        ? balances.find((b) => b.id === editing.balanceId) ?? selectable.find((b) => b.assignmentId === assignmentId)
        : selectable.find((b) => b.assignmentId === assignmentId),
    [balances, editing, selectable, assignmentId],
  );
  const policy = selected ? policyMap.get(selected.policyId) : undefined;
  const unlimited = policy?.unlimitedQuota ?? false;

  // One click is a request for that day; the second click makes it a span.
  const pickedEnd = awaitingEnd ? startDate : endDate;
  const picked = Boolean(startDate && pickedEnd);
  const oneDay = startDate === pickedEnd;
  // Parts of a day where the policy offers them — and on an edit of a request that already has one, so it can be kept or
  // made whole; the server judges it by today's rules.
  const offered = partsOffer(policy);
  const offer = editing && hoursOf(editing) ? "hours" : offered === "none" && editing && hasHalf(spanOf(editing)) ? "halves" : offered;
  const sent = sentDayParts(offer, oneDay, parts);
  const { data: lastPreview, isError: countFailed, isPlaceholderData: recounting, refetch: recount } = useTimeOffRequestDuration(
    assignmentId || undefined,
    startDate,
    pickedEnd,
    sent,
    // Filed leave is moved, not filed anew: an edit onto booked days is refused when it is saved.
    editing ? undefined : onOverlap,
    editing?.id,
  );
  const busyIn = (startDate: string, endDate: string) =>
    selected ? { userId, policyId: selected.policyId, startDate, endDate } : null;
  // The days it already holds stay its own: only new ones are asked about.
  const sameDays = Boolean(editing) && startDate === editing?.startDate && pickedEnd === editing?.endDate;
  // The month on show with its neighbours' days, and the picked days, which may lie in other months.
  const { data: heldOnMonth } = useTimeOffBusyDays(
    busyIn(dateToISO(new Date(cursor.year, cursor.month, -6)), dateToISO(new Date(cursor.year, cursor.month + 1, 14))),
  );
  const { data: heldPicked } = useTimeOffBusyDays(picked && !sameDays ? busyIn(startDate, pickedEnd) : null);
  const held = useMemo(() => {
    const byDay = new Map<string, { stops: boolean; tip: string }>();
    for (const d of heldOnMonth ?? []) {
      // The one that stops comes first for its day.
      if (byDay.has(d.date)) continue;
      byDay.set(d.date, { stops: d.stops, tip: t("request.busy.tip", { name: d.name, closed: d.closed ? "yes" : "no" }) });
    }
    return byDay;
  }, [heldOnMonth, t]);
  const spells = useMemo(() => busySpells(heldPicked ?? []), [heldPicked]);
  const stopping = spells.filter((s) => s.stops);
  const stopped = stopping.length > 0;
  const durationPreview = recounting ? undefined : lastPreview;
  const booked = picked ? (lastPreview?.booked ?? []) : [];
  // The server's count, or nothing yet: no client estimate stands in for it.
  const counting = picked && Boolean(selected) && !durationPreview && !countFailed;
  const days = picked ? (durationPreview?.amount ?? 0) : 0;
  const unit = unitOf(policy, durationPreview ? durationPreview.countingMode === TimeOffPolicyCountingMode.WorkingDays : undefined);
  // What a request is checked against: the balance minus what waits for approval. Edited, the request's own
  // days come back first, waiting or approved — they are replaced, not added to.
  const balanceNow = selected
    ? leftOf(selected, 0) + (editing?.requestedAmount ?? 0)
    : 0;
  // A half-day holiday among the picked days costs half a day — the server says which they are. Not
  // said of a request that counts nothing: a second half on such a day is the holiday's whole, and
  // "counts as half a day" would be false.
  const halfDays = picked && days > 0 ? (durationPreview?.halfDayHolidays ?? []) : [];
  // Each balance period the range falls in is charged its own days and judged on its own balance. The server says what
  // each gives and has; a request being edited gets its own share back on every one.
  const ownShare = (balanceId: string | null) => {
    if (!editing || !balanceId) return 0;
    const later = editing.laterParts ?? [];
    return balanceId === editing.balanceId
      ? later.reduce((rest, part) => rest - part.amount, editing.requestedAmount)
      : (later.find((part) => part.balanceId === balanceId)?.amount ?? 0);
  };
  // The rules are the server's to judge: a policy may let the balance go below zero.
  const brokenRules = picked ? (durationPreview?.brokenRules ?? []) : [];
  const stops = durationPreview?.ruleBreaks === "STOP";
  // An edit asks only about what the new dates add.
  const freshlyBroken = brokenRules.length > 0 && (editing ? durationPreview?.asksAnyway === true : true);
  const asksAnyway = freshlyBroken && !stops;
  const refusedByPolicy = !coverageWarning && (stopped || (freshlyBroken && stops));
  const periodRows = (picked ? (durationPreview?.periods ?? []) : []).map((p) => {
    const own = ownShare(p.balanceId);
    const periodAfter = p.available + own - p.amount;
    return { ...p, after: periodAfter };
  });
  // Inside the period on show the row reads as it always does; over several, or in the next one, it names the period.
  const namesPeriod = periodRows.length > 1 || (periodRows.length === 1 && periodRows[0].periodStart !== selected?.periodStart);
  const available = !namesPeriod && periodRows.length === 1 ? periodRows[0].after + days : balanceNow;
  const after = available - days;

  const { data: usualApprovers } = useTimeOffApproverPreview(assignmentId || undefined);
  const { data: approversAnyway } = useTimeOffApproverPreview(asksAnyway ? assignmentId || undefined : undefined, true);
  // A policy that asks nobody still has somebody answer leave that breaks its rules.
  const onlyAsBroken = asksAnyway && usualApprovers?.steps.length === 0 && (approversAnyway?.steps.length ?? 0) > 0;
  const approvers = onlyAsBroken ? approversAnyway : usualApprovers;
  const firstApprover = approvers?.deciders[0];
  const [firstStep, ...laterSteps] = approvers?.steps ?? [];

  const pickDay = (iso: string) => {
    setFieldErrors((f) => ({ ...f, dates: undefined }));
    // A refusal was about the days it was sent with, not the new ones.
    setError(null);
    if (!awaitingEnd || !startDate || iso < startDate) {
      setParts((p) => keepDayParts(oneDay, true, p));
      setStartDate(iso);
      setEndDate(iso);
      setAwaitingEnd(true);
      return;
    }
    setParts((p) => keepDayParts(oneDay, iso === startDate, p));
    setEndDate(iso);
    setAwaitingEnd(false);
    setHovered(null);
  };

  const shownRange = startDate
    ? awaitingEnd
      ? { start: startDate, end: hovered && hovered > startDate ? hovered : startDate }
      : { start: startDate, end: endDate || startDate, ...sent }
    : null;

  const step = (by: -1 | 1) =>
    setCursor((c) => {
      const d = new Date(c.year, c.month + by, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  // Never disabled: pressing it with something missing says so under that field.
  const handleSubmit = async () => {
    if (sending || (stopped && !coverageWarning)) return;
    // Already filed: the window only waits to be read, and a second Enter must not file it again.
    if (coverageWarning) {
      onCloseAction();
      return;
    }
    const missing = {
      policy: assignmentId ? undefined : t("request.pickPolicy"),
      dates: !startDate ? t("request.pickDays") : undefined,
    };
    setFieldErrors(missing);
    if (missing.policy || missing.dates) return;
    setAwaitingEnd(false);
    // The box says why; there is nothing to send.
    if (freshlyBroken && stops) return;
    setError(null);
    const refused = async (e: unknown) => {
      // Sent before the count came, or the rules changed since: the box says it, not a line at the bottom.
      if (isRuleRefusal(e) && (await recount()).data?.brokenRules?.length) return;
      setError(e instanceof Error ? e.message : t("request.failed"));
    };
    if (editing) {
      try {
        await editMutation.mutateAsync({
          requestId: editing.id,
          userId,
          startDate,
          endDate: pickedEnd,
          ...sent,
          reason: reason.trim() || null,
          ...(mayRequestApprovals ? { requestApprovals } : {}),
          ...(forSomeoneElse ? { notifyPerson } : {}),
          ...(asksAnyway ? { askAnyway: true } : {}),
        });
        showSuccess(requestApprovals ? t("request.datesChangedAsked") : t("request.datesChanged"));
        onCloseAction();
      } catch (e) {
        await refused(e);
      }
      return;
    }
    try {
      const result = await createMutation.mutateAsync({
        assignmentId,
        startDate,
        endDate: pickedEnd,
        ...sent,
        reason: reason.trim() || null,
        onOverlap,
        ...(forSomeoneElse ? { notifyPerson } : {}),
        ...(asksAnyway ? { askAnyway: true } : {}),
      });
      onSentAction?.(firstApprover?.name ?? null);
      // A policy set to WARN lets the request through and tells the person the days are thin.
      const warnDays = result.data?.coverageWarningDays ?? [];
      if (warnDays.length > 0 && spells.length === 0) {
        setCoverageWarning(warnDays);
        return;
      }
      // The chat says what came of its own draft, and a request for somebody else is not the reader's to follow.
      if (firstApprover && !forSomeoneElse && !onSentAction) {
        setSentTo(firstApprover.name);
        return;
      }
      const celebrated = !firstApprover && !forSomeoneElse && (await checkFirstTimeOff());
      if (!celebrated) showSuccess(firstApprover ? t("request.sentTo", { name: firstApprover.name }) : t("request.sent"));
      onCloseAction();
    } catch (e) {
      await refused(e);
    }
  };

  const balanceRow = (() => {
    const bUnit = balanceUnit(unit);
    if (counting) {
      // Laid out like the figures it stands for: the change on the left, the number and its unit on the right.
      return (
        <div className="flex min-h-17 items-center gap-3 rounded-tint bg-subtle px-4 py-3">
          <Skeleton className="h-5 w-36" />
          <span className="flex-1" />
          {unlimited ? (
            <Skeleton className="h-7 w-20" />
          ) : (
            <span className="flex flex-col items-end gap-1">
              <Skeleton className="h-7 w-10" />
              <Skeleton className="h-3.5 w-24" />
            </span>
          )}
        </div>
      );
    }
    if (selected && picked && countFailed) {
      return (
        <LeaveBalanceRow
          change={<span className="font-normal text-secondary">{t("request.countFailed")}</span>}
          noLimit={unlimited ? t("noLimit") : undefined}
          value={formatDayAmount(available)}
          unit={t("left", { unit: bUnit, count: available })}
        />
      );
    }
    if (!selected || !picked || days <= 0) {
      return (
        <LeaveBalanceRow
          change={
            fieldErrors.dates ? (
              <span role="alert" className="font-normal text-danger-text">{fieldErrors.dates}</span>
            ) : (
              <span className="font-normal text-secondary">{t("request.pickDays")}</span>
            )
          }
          noLimit={unlimited ? t("noLimit") : undefined}
          value={selected ? formatDayAmount(available) : undefined}
          unit={selected ? t("left", { unit: bUnit, count: available }) : undefined}
        />
      );
    }
    if (durationPreview?.noBalance) {
      return (
        <LeaveBalanceRow
          change={lengthOf(t, days, unit, "−")}
          note={
            <span className="text-status-declined-text">
              {durationPreview.appliesFrom && policy
                ? t("request.appliesFrom", {
                    policy: policy.name,
                    date: formatDisplayDate(durationPreview.appliesFrom, { style: "medium" }),
                  })
                : t("request.noBalance")}
            </span>
          }
        />
      );
    }
    if (namesPeriod) {
      return (
        <SplitBalanceRow
          change={lengthOf(t, days, unit, "−")}
          current={periodRows[0]}
          later={periodRows.slice(1)}
          unit={unit}
          noLimit={unlimited ? t("noLimit") : undefined}
        />
      );
    }
    const sentSpan = { start: startDate, end: pickedEnd, ...sent };
    return (
      <LeaveBalanceRow
        change={lengthOf(t, days, unit, "−")}
        note={hasPart(sentSpan) ? spanText(sentSpan, { weekday: oneDay }) : undefined}
        noLimit={unlimited ? t("noLimit") : undefined}
        value={after < 0 ? `−${formatDayAmount(-after)}` : formatDayAmount(after)}
        unit={after < 0 ? t("unitWord", { unit: bUnit, count: Math.abs(after) }) : t("leftAfter", { unit: bUnit, count: after })}
      />
    );
  })();

  if (sentTo) {
    return <RequestSent dates={shortDates.range(startDate, pickedEnd, { weekday: true })} approver={sentTo} onClose={onCloseAction} />;
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) discard.requestClose(); }}>
        {/* The policy select opens closed: the window takes the focus itself, not its first field. */}
        <DialogContent
          aria-describedby={undefined}
          frame="simple"
          className="sm:max-w-[840px]"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus();
          }}
          onKeyDown={(e) => {
            // No field has the focus yet, so no form sees this Enter. A repeat is the key that opened the window, held.
            if (e.key !== "Enter" || e.repeat || e.target !== e.currentTarget) return;
            e.preventDefault();
            void handleSubmit();
          }}
        >
          <DialogHeader>
            <DialogTitle>
              {editing
                ? t("request.editTitle")
                : forName
                  ? t("request.titleFor", { name: forName })
                  : t("request.title")}
            </DialogTitle>
          </DialogHeader>

          <form noValidate className="grid" onSubmit={(e) => { e.preventDefault(); void handleSubmit(); }}>
            <div className="mt-5 grid grid-cols-1 gap-y-5 sm:grid-cols-[392px_1px_minmax(0,1fr)] sm:gap-x-4">
            <div className="min-w-0">
              <LeaveMonthGrid
                year={cursor.year}
                month={cursor.month}
                range={shownRange}
                preview={awaitingEnd && Boolean(hovered && startDate && hovered > startDate)}
                holidays={holidays}
                isNonWorking={isNonWorking}
                booked={taken}
                lockBooked
                held={held}
                markHolidays
                frameless
                onStep={step}
                onDayClick={sending ? undefined : pickDay}
                onDayHover={awaitingEnd ? setHovered : undefined}
                sixRows
              />
              {holidaysError ? (
                <InlineAlert
                  tone="declined"
                  className="mt-2"
                  action={
                    <Button type="button" variant="secondary" size="sm" onClick={() => void refetchHolidays()}>
                      {tCommon("actions.retry")}
                    </Button>
                  }
                >
                  {tHolidays("notMarked")}
                </InlineAlert>
              ) : null}
              {bookedKey.approved || bookedKey.pending ? (
                <p className="mx-1 mt-3 flex items-center gap-4 text-hint text-tertiary">
                  {bookedKey.approved ? (
                    <span className="inline-flex items-center gap-1.5">
                      <PolicyMarker color={bookedKey.approved} size="sm" className="size-3" />
                      {t("request.booked.key")}
                    </span>
                  ) : null}
                  {bookedKey.pending ? (
                    <span className="inline-flex items-center gap-1.5">
                      <PolicyMarker color={bookedKey.pending} size="sm" pending className="size-3" />
                      {t("request.booked.keyPending")}
                    </span>
                  ) : null}
                </p>
              ) : null}
            </div>

            <span aria-hidden className="hidden bg-divider sm:block" />

            <div className="min-w-0">
              {editing ? (
                <p className="flex h-9 items-center gap-2 text-body font-medium text-primary">
                  <PolicyMarker color={policy?.color} />
                  <span className="truncate">{policy?.name ?? tCalendar("balances.fallbackName")}</span>
                </p>
              ) : (
              <SearchableSelect
                options={selectable.map((b) => {
                  const p = policyMap.get(b.policyId);
                  return {
                    value: b.assignmentId,
                    label: p?.name ?? tCalendar("balances.fallbackName"),
                    icon: <PolicyMarker color={p?.color} />,
                    hint: isOneOfSeveral(b) && !p?.unlimitedQuota
                      ? t("request.leftOnPolicy", {
                          amount: tTimeOff(p?.unit === TimeOffPolicyUnit.Hours ? "amount.hours" : "amount.days", dayAmountArgs(leftOf(b))),
                        })
                      : undefined,
                  };
                })}
                value={assignmentId || null}
                onChange={(v) => {
                  setAssignmentId(v ?? "");
                  setFieldErrors((f) => ({ ...f, policy: undefined }));
                  setError(null);
                }}
                placeholder={t("request.selectPolicy")}
                disabled={sending}
                clearable={false}
              />
              )}
              <FieldError>{fieldErrors.policy}</FieldError>

            {offer !== "none" && startDate ? (
              <div className="mt-3">
                <DayPartToggle oneDay={oneDay} offer={offer} parts={sent} onChange={setParts} disabled={sending} />
              </div>
            ) : null}

            {stopped ? null : <div className="mt-3">{balanceRow}</div>}
            {!stopped && !counting && brokenRules.length > 0 ? <OutsidePolicyRows rules={brokenRules} name={forName} /> : null}
            {(stopped ? stopping : spells).map((spell) => (
              <BusyDaysNote
                key={`${spell.name}-${spell.group ?? ""}-${spell.spans[0].start}`}
                spell={spell}
                approverName={firstApprover?.name}
              />
            ))}
            {picked && startDate && !stopped ? (
              <AlsoOff userId={userId} startDate={startDate} endDate={pickedEnd} forOther={Boolean(forName)} />
            ) : null}
            {booked.length > 0 && !stopped ? (
              <div className="mt-3 flex flex-col gap-3">
                <BookedDays
                  booked={booked}
                  filed={lastPreview?.filed ?? []}
                  policyName={policy?.name ?? tCalendar("balances.fallbackName")}
                  choice={onOverlap}
                  fixed={lastPreview?.alwaysTakesOver}
                  onChoiceAction={(choice) => { setOnOverlap(choice); setError(null); }}
                  disabled={sending}
                />
              </div>
            ) : null}
            {halfDays.length > 0 ? (
              <InlineAlert tone="pending" icon={InformationCircleIcon} className="mt-2">
                {t("request.halfDayHoliday", {
                  count: halfDays.length,
                  dates: halfDays.map((d) => shortDates.date(d, { hideYear: true })).join(", "),
                })}
              </InlineAlert>
            ) : null}

            {picked && durationPreview?.noteAskedOn ? (
              <p className="mt-2 flex items-start gap-2 rounded-control bg-mist px-3 py-2.5 text-label font-normal text-secondary">
                <Icon icon={InformationCircleIcon} size="sm" className="mt-px shrink-0" />
                <span>
                  {t.rich(forName ? "request.noteFromFor" : "request.noteFrom", {
                    name: forName ?? "",
                    day: (durationPreview.noteFromDay ?? 0) > 1 ? durationPreview.noteFromDay! : 0,
                    soon: durationPreview.noteAskedOn <= today ? "yes" : "no",
                    date: shortDates.date(durationPreview.noteAskedOn, { weekday: true, hideYear: true }),
                    b: (words) => <strong className="font-semibold text-primary">{words}</strong>,
                  })}
                </span>
              </p>
            ) : null}
            {picked && startDate && durationPreview?.unpaidFrom ? (
              <PayLine
                className="mt-2"
                unpaidFrom={durationPreview.unpaidFrom}
                paidFirstDays={durationPreview.paidFirstDays}
                startDate={startDate}
              />
            ) : null}

            <div className="mt-4">
              <Label htmlFor="req-reason" className="mb-1.5 gap-1.5 text-label font-medium text-secondary">
                {t("request.note")}<OptionalMark />
              </Label>
              <Textarea
                id="req-reason"
                maxLength={LEAVE_TEXT_MAX}
                className="min-h-14"
                placeholder={t("request.notePlaceholder")}
                value={reason}
                onChange={(e) => setReason(e.currentTarget.value)}
                onKeyDown={(e) => {
                  // Shift+Enter is a new line; an Enter that picks a word in an input method is neither.
                  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  void handleSubmit();
                }}
                rows={2}
                disabled={sending}
              />
            </div>

            {mayRequestApprovals ? (
              <label className="mt-4 flex items-center gap-2 text-body text-primary">
                <Checkbox
                  checked={requestApprovals}
                  onCheckedChange={(next) => setRequestApprovals(next === true)}
                  disabled={sending}
                />
                {t("request.requestApprovals")}
              </label>
            ) : null}
            {forSomeoneElse ? (
              <label className="mt-4 flex items-center gap-2 text-body text-primary">
                <Checkbox
                  checked={notifyPerson}
                  onCheckedChange={(next) => setNotifyPerson(next === true)}
                  disabled={sending}
                />
                {t("request.notifyPerson", { hasName: forName ? "yes" : "no", name: forName ?? "" })}
              </label>
            ) : null}
            </div>
            </div>

            {error ? <FormError message={error} className="mt-4" /> : null}

            {coverageWarning && (
              <div className="mt-4 rounded-tint bg-status-pending-bg px-4 py-3">
                <p className="text-body font-medium text-status-pending-text">{tCalendar("request.coverage.submitted")}</p>
                <p className="mt-1 text-hint text-status-pending-text">
                  {tCalendar("request.coverage.warning", {
                    count: coverageWarning.length,
                    days: coverageWarning.map((d) => formatDisplayDate(d, { style: "medium" })).join(", "),
                  })}
                </p>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-2">
              {/* Everybody it goes to, step by step; no line when nobody resolves. */}
              {refusedByPolicy ? (
                <p className="mr-auto text-label font-normal text-secondary">{t("againstPolicy.stopped", { policy: policy?.name ?? "" })}</p>
              ) : firstStep && !coverageWarning && (!mayRequestApprovals || requestApprovals) ? (
                <p className="mr-auto flex min-w-0 items-center gap-2 text-label font-normal text-secondary">
                  <Avatar className="size-6">
                    {firstStep.avatarUrl ? <AvatarImage src={firstStep.avatarUrl} alt="" /> : null}
                    <AvatarFallback name={firstStep.name}>{initialsOf(firstStep.name)}</AvatarFallback>
                  </Avatar>
                  <span className="line-clamp-2">
                    {t.rich("request.goesTo", {
                      more: laterSteps.length,
                      ordered: approvers?.ordered ? "yes" : "no",
                      // One approver by full name; several share the line, so by first name.
                      name: laterSteps.length > 0 ? firstStep.givenName || firstStep.name : firstStep.name,
                      second: laterSteps[0] ? laterSteps[0].givenName || laterSteps[0].name : "",
                      rest: laterSteps.slice(1).map((one) => one.givenName || one.name).join(t("request.goesToJoin", { ordered: approvers?.ordered ? "yes" : "no" })),
                      b: (chunks) => <span className="font-medium text-primary">{chunks}</span>,
                    })}
                  </span>
                </p>
              ) : null}
              {coverageWarning ? (
                <Button type="button" onClick={onCloseAction}>{tCalendar("request.gotIt")}</Button>
              ) : (
                <>
                  {refusedByPolicy ? null : (
                  <Button type="submit" loading={sending}>
                    {editing
                      ? sending
                        ? tCommon("actions.saving")
                        : asksAnyway ? t("request.saveAnyway") : tCommon("actions.save")
                      : sending
                      ? t("request.sending")
                      : asksAnyway
                      ? t("request.submitAnyway")
                      : days > 0
                        ? t("request.submit", { unit: balanceUnit(unit), count: days, amount: formatDayAmount(days) })
                        : t("request.title")}
                  </Button>
                  )}
                </>
              )}
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
};

export default RequestTimeOffModal;
