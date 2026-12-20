"use client";

import { dateToISO, isoToDate, useDateFormatter } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { useShortDates } from "@/lib/date";
import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { FieldError } from "@/components/desact/field-error";
import { Skeleton } from "@/components/desact/skeleton";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { InlineAlert } from "@/components/desact/alert";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { LEAVE_TEXT_MAX } from "@/components/modules/timeOff/lib/leaveText";
import { showSuccess } from "@/lib/errors/errorToast";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";

import { useEditTimeOffRequest } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useEditTimeOffRequest";
import { useCreateTimeOffRequest } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useCreateTimeOffRequest";
import { useTimeOffRequestDuration } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestDuration";
import { useTimeOffApproverPreview } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffApproverPreview";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { asTimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import type { EmployeeTimeOffBalance, TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { useUserPublicHolidays } from "@/components/modules/calendar/hooks/useUserPublicHolidays";
import { expandSpanToDays, nonWorkingDayTest } from "@/components/modules/calendar/lib/dateRange";
import { LeaveBalanceRow, SplitBalanceRow } from "@/components/modules/timeOff/LeaveBalanceRow";
import { LeaveMonthGrid } from "@/components/modules/timeOff/LeaveMonthGrid";
import { balanceUnit, lengthOf, unitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { DayPartToggle } from "@/components/modules/timeOff/DayPartToggle";
import {
  allowsHalfDays,
  hasHalf,
  keepDayParts,
  sentDayParts,
  WHOLE_DAYS,
  type DayParts,
} from "@/components/modules/timeOff/lib/dayParts";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";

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
  /** A new request filled in ahead — a drafted one opened to change before it is sent. */
  draft?: { assignmentId: string; startPart?: string; endPart?: string; reason?: string };
  /** The request is filed: whom it went to first, when anyone. */
  onSentAction?: (approverName: string | null) => void;
  onCloseAction: () => void;
};

/**
 * The request window. The submit button is never disabled — pressing it with nothing picked says so. The count is the
 * server's alone: figures shimmer until it answers, no calendar-day guess. Half days only on a policy that offers
 * them; an edit always sends the halves it shows, as leaving them out makes them whole.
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
  draft,
  onSentAction,
  onCloseAction,
}) => {
  const t = useTranslations("leave");
  const { format: formatDayAmount } = useDayAmount();
  const tCalendar = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  const createMutation = useCreateTimeOffRequest();
  const editMutation = useEditTimeOffRequest();
  const sending = createMutation.isPending || editMutation.isPending;
  const shortDates = useShortDates();
  const spanText = useLeaveSpanText();
  const { company } = useCompanyData();
  const isNonWorking = useMemo(() => nonWorkingDayTest(company?.workingDays), [company?.workingDays]);
  const { data: holidayRows } = useUserPublicHolidays({ userId });
  const holidays = useMemo(
    () => new Map((holidayRows ?? []).flatMap((h) => expandSpanToDays(h.holidayDate, h.endDate).map((d) => [d, h.name] as const))),
    [holidayRows],
  );

  // Only the periods a request could fall into — one row per assignment, the earliest period not yet over; a
  // VACATION policy first, and so picked by default.
  const selectable = useMemo(() => {
    const today = dateToISO(new Date());
    const open = balances.filter((b) => !b.periodEnd || b.periodEnd >= today);
    const byAssignment = new Map<string, EmployeeTimeOffBalance>();
    for (const b of [...open].sort((a, c) => a.periodStart.localeCompare(c.periodStart))) {
      if (!byAssignment.has(b.assignmentId)) byAssignment.set(b.assignmentId, b);
    }
    const isVacation = (b: EmployeeTimeOffBalance) =>
      policyMap.get(b.policyId)?.leaveTypeCategory === LeaveTypeCategory.Vacation ? 0 : 1;
    return [...byAssignment.values()].sort((a, c) => isVacation(a) - isVacation(c));
  }, [balances, policyMap]);

  const [assignmentId, setAssignmentId] = useState(
    editing?.assignmentId ??
      (draft && selectable.some((b) => b.assignmentId === draft.assignmentId) ? draft.assignmentId : undefined) ??
      selectable[0]?.assignmentId ??
      "",
  );
  const [startDate, setStartDate] = useState(editing?.startDate ?? initialStartDate ?? "");
  const [endDate, setEndDate] = useState(editing?.endDate ?? initialEndDate ?? initialStartDate ?? "");
  /** The first day is picked and the second is awaited — the band follows the pointer. */
  const [awaitingEnd, setAwaitingEnd] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [cursor, setCursor] = useState(() => {
    const first = editing?.startDate ?? initialStartDate;
    const d = first ? isoToDate(first) : new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [reason, setReason] = useState(editing?.reason ?? draft?.reason ?? "");
  const [parts, setParts] = useState<DayParts>(() =>
    editing
      ? { startPart: editing.startPart ?? WHOLE_DAYS.startPart, endPart: editing.endPart ?? WHOLE_DAYS.endPart }
      : draft
        ? {
            startPart: asTimeOffDayPart(draft.startPart) ?? WHOLE_DAYS.startPart,
            endPart: asTimeOffDayPart(draft.endPart) ?? WHOLE_DAYS.endPart,
          }
        : WHOLE_DAYS,
  );
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ policy?: string; dates?: string }>({});
  /** Set once the request has been filed and the coverage cap wants the person to know. */
  const [coverageWarning, setCoverageWarning] = useState<string[] | null>(null);
  // The draft as the window opened, so closing asks only when something was changed in it.
  const draftNow = JSON.stringify({ assignmentId, startDate, endDate, reason, parts });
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
  // Halves where the policy offers them — and on an edit of a request that already has one, so it can be kept or made
  // whole; the server judges it by today's rules.
  const offerHalves = allowsHalfDays(policy?.minRequestUnit) || Boolean(editing && hasHalf(spanOf(editing)));
  const sent = sentDayParts(offerHalves, oneDay, parts);
  const { data: durationPreview, isError: countFailed } = useTimeOffRequestDuration(
    assignmentId || undefined,
    startDate,
    pickedEnd,
    sent,
  );
  // The server's count, or nothing yet: no client estimate stands in for it.
  const counting = picked && Boolean(selected) && !durationPreview && !countFailed;
  const days = picked ? (durationPreview?.amount ?? 0) : 0;
  const unit = unitOf(policy, durationPreview ? durationPreview.countingMode === TimeOffPolicyCountingMode.WorkingDays : undefined);
  // What a request is checked against: the balance minus what waits for approval. Edited, the request's own
  // reserve comes back first — it is replaced, not added to.
  const available = selected
    ? (selected.availableBalance ?? selected.currentBalance) + (editing?.status === "PENDING" ? editing.requestedAmount : 0)
    : 0;
  const after = available - days;
  // A half-day holiday among the picked days costs half a day — the server says which they are. Not
  // said of a request that counts nothing: a second half on such a day is the holiday's whole, and
  // "counts as half a day" would be false.
  const halfDays = picked && days > 0 ? (durationPreview?.halfDayHolidays ?? []) : [];
  // A range reaching into the next balance period is split by date between the two: each period is charged its
  // own days and judged on its own balance. The server says what each gives and has; a waiting request being edited
  // gets its own share back on each side, as it does on one.
  const periodRows = (picked ? (durationPreview?.periods ?? []) : []).map((p, i) => {
    const own = editing?.status === "PENDING"
      ? i === 0
        ? editing.requestedAmount - (editing.nextPeriodAmount ?? 0)
        : (editing.nextPeriodAmount ?? 0)
      : 0;
    const periodAfter = p.available + own - p.amount;
    return { ...p, after: periodAfter, short: !unlimited && p.amount > 0 && periodAfter < 0 };
  });
  const short = periodRows.length === 2
    ? periodRows.some((p) => p.short)
    : !unlimited && days > 0 && after < 0;

  const { data: approvers } = useTimeOffApproverPreview(assignmentId || undefined);
  const firstApprover = approvers?.deciders[0];
  const moreApprovers = Math.max((approvers?.deciders.length ?? 0) - 1, 0);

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
    if (sending) return;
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
    setError(null);
    if (editing) {
      try {
        await editMutation.mutateAsync({
          requestId: editing.id,
          userId,
          startDate,
          endDate: pickedEnd,
          ...sent,
          reason: reason.trim() || null,
        });
        showSuccess(t("request.datesChanged"));
        onCloseAction();
      } catch (e) {
        setError(e instanceof Error ? e.message : t("request.failed"));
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
      });
      onSentAction?.(firstApprover?.name ?? null);
      // A policy set to WARN lets the request through and tells the person the days are thin.
      const warnDays = result.data?.coverageWarningDays ?? [];
      if (warnDays.length > 0) {
        setCoverageWarning(warnDays);
        return;
      }
      showSuccess(firstApprover
        ? t("request.sentTo", { name: firstApprover.name.split(" ")[0] })
        : t("request.sent"));
      onCloseAction();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("request.failed"));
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
          change={<span className="font-normal text-secondary">{t("request.pickDays")}</span>}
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
          short
        />
      );
    }
    if (periodRows.length === 2) {
      return (
        <SplitBalanceRow
          change={lengthOf(t, days, unit, "−")}
          current={periodRows[0]}
          next={periodRows[1]}
          unit={unit}
          noLimit={unlimited ? t("noLimit") : undefined}
        />
      );
    }
    const sentSpan = { start: startDate, end: pickedEnd, ...sent };
    return (
      <LeaveBalanceRow
        change={lengthOf(t, days, unit, "−")}
        note={hasHalf(sentSpan) ? spanText(sentSpan, { weekday: oneDay }) : undefined}
        noLimit={unlimited ? t("noLimit") : undefined}
        short={short}
        value={formatDayAmount(after)}
        unit={short ? t("unitWord", { unit: bUnit, count: Math.abs(after) }) : t("leftAfter", { unit: bUnit, count: after })}
      />
    );
  })();

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) discard.requestClose(); }}>
        {/* The policy select opens closed: the window takes the focus itself, not its first field. */}
        <DialogContent
          aria-describedby={undefined}
          frame="simple"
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
            <div className="mt-5">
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
            </div>

            <div className="mt-4">
              <LeaveMonthGrid
                year={cursor.year}
                month={cursor.month}
                range={shownRange}
                preview={awaitingEnd && Boolean(hovered && startDate && hovered > startDate)}
                holidays={holidays}
                isNonWorking={isNonWorking}
                onStep={step}
                onDayClick={sending ? undefined : pickDay}
                onDayHover={awaitingEnd ? setHovered : undefined}
                sixRows
              />
              <FieldError>{fieldErrors.dates}</FieldError>
            </div>

            {offerHalves && startDate ? (
              <div className="mt-3">
                <DayPartToggle oneDay={oneDay} parts={sent} onChange={setParts} disabled={sending} />
              </div>
            ) : null}

            <div className="mt-3">{balanceRow}</div>
            {halfDays.length > 0 ? (
              <InlineAlert tone="pending" icon={InformationCircleIcon} className="mt-2">
                {t("request.halfDayHoliday", {
                  count: halfDays.length,
                  dates: halfDays.map((d) => shortDates.date(d, { hideYear: true })).join(", "),
                })}
              </InlineAlert>
            ) : null}

            {picked && durationPreview?.certificateRequired ? (
              <InlineAlert tone="pending" icon={InformationCircleIcon} className="mt-2">
                {forName ? t("request.certificateFor", { name: forName }) : t("request.certificate")}
              </InlineAlert>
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
                  // Enter alone is a new line in the note.
                  if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
                  e.preventDefault();
                  void handleSubmit();
                }}
                rows={2}
                disabled={sending}
              />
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
              {/* Who decides: the first, and "+N"; no line when nobody resolves. */}
              {firstApprover && !coverageWarning && (
                <p className="mr-auto flex min-w-0 items-center gap-2 text-label font-normal text-secondary">
                  <Avatar className="size-5">
                    {firstApprover.avatarUrl ? <AvatarImage src={firstApprover.avatarUrl} alt="" /> : null}
                    <AvatarFallback name={firstApprover.name}>{firstApprover.name.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <span className="truncate">
                    {t.rich(moreApprovers > 0 ? "request.goesToMore" : "request.goesTo", {
                      name: firstApprover.name,
                      count: moreApprovers,
                      b: (chunks) => <span className="font-medium text-primary">{chunks}</span>,
                    })}
                  </span>
                </p>
              )}
              {coverageWarning ? (
                <Button type="button" onClick={onCloseAction}>{tCalendar("request.gotIt")}</Button>
              ) : (
                <>
                  <Button type="button" variant="ghost" onClick={discard.requestClose} disabled={sending}>
                    {tCommon("actions.cancel")}
                  </Button>
                  <Button type="submit" loading={sending}>
                    {editing
                      ? sending
                        ? tCommon("actions.saving")
                        : tCommon("actions.save")
                      : sending
                      ? t("request.sending")
                      : days > 0
                        ? t("request.submit", { unit: balanceUnit(unit), count: days, amount: formatDayAmount(days) })
                        : t("request.title")}
                  </Button>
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
