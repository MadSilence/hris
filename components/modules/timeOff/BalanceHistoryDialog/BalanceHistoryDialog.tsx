"use client";

import { errorCodes } from "@/lib/errors/codes";
import { FC, ReactNode, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import {
  Add01Icon,
  Alert02Icon,
  ArrowRight02Icon,
  Calendar03Icon,
  Clock01Icon,
  PencilEdit02Icon,
  Cancel01Icon,
  ArrowTurnBackwardIcon,
  MinusSignIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { Skeleton } from "@/components/desact/skeleton";
import { FieldError } from "@/components/desact/field-error";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { Illustration } from "@/components/illustrations";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { DatePicker } from "@/components/ui/DatePicker";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import { useShortDates, isoToday } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import type { EmployeeTimeOffBalance, TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { TimeOffBalanceTransactionType, type EmployeeTimeOffBalanceTransactionDTO } from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { getEmployeeTimeOffBalanceTransactionsQueryKey } from "@/components/modules/timeOff/utils";
import { employeeTimeOffBalancesService } from "@/components/modules/timeOff/balances/services/employeeTimeOffBalancesService";
import { useAdjustEmployeeTimeOffBalance } from "@/components/modules/timeOff/balances/hooks/useAdjustEmployeeTimeOffBalance";
import { balanceUnit, belowAllowed, lengthOf, signedLengthOf, unitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { leftOf } from "@/components/modules/timeOff/lib/balances";

const ICON: Record<TimeOffBalanceTransactionType, IconSvgElement> = {
  [TimeOffBalanceTransactionType.Usage]: Calendar03Icon,
  [TimeOffBalanceTransactionType.Adjustment]: PencilEdit02Icon,
  [TimeOffBalanceTransactionType.Carryover]: ArrowRight02Icon,
  [TimeOffBalanceTransactionType.Accrual]: Add01Icon,
  [TimeOffBalanceTransactionType.Expiry]: Cancel01Icon,
  [TimeOffBalanceTransactionType.Reversal]: ArrowTurnBackwardIcon,
};

/** `left`: the days after the last working day, taken off this allowance and drawn with it. */
type Row = { tx: EmployeeTimeOffBalanceTransactionDTO; running: number; left?: number };
/** Days given and taken back the same day because the person leaves are one line: what they were given. */
const withLeavingShare = (rows: Row[]): Row[] => {
  const out: Row[] = [];
  for (const row of rows) {
    const before = out[out.length - 1];
    if (row.tx.reason === "LEAVING_SHARE" && before?.tx.reason === "YEARLY_ALLOWANCE" && before.tx.effectiveDate === row.tx.effectiveDate) {
      out[out.length - 1] = { tx: { ...before.tx, amount: before.tx.amount + row.tx.amount }, running: row.running, left: -row.tx.amount };
    } else out.push(row);
  }
  return out;
};

type Period = { balance: EmployeeTimeOffBalance; rows: Row[] };

/** The reasons the backend writes as codes (`BalanceLedgerReasons`). */
const LEDGER_REASONS = [
  "YEARLY_ALLOWANCE", "ACCRUED", "AFTER_LAST_DAY", "LEAVING_SHARE", "TENURE_BONUS", "QUOTA_CHANGED", "SCHEDULE_CHANGED", "CARRIED_OVER",
  "MOVED_IN", "MOVED_OUT", "LEAVE_MOVED",
  "OPENING_ADJUSTMENT", "OVERTIME_TIME_OFF", "HOLIDAY_ON_DAY_OFF", "HOLIDAY_DAY_EXPIRED",
  "EDIT_DATES_REVERSED", "EDIT_DATES_CHARGED", "RECOUNT_REVERSED", "RECOUNTED",
  // Leave settled for a cause nobody decided: given back whole, or cut at a last day.
  "EMPLOYMENT_ENDED", "ASSIGNMENT_ENDED", "POLICY_ARCHIVED", "NOTHING_LEFT", "TAKEN_OVER",
  "EMPLOYMENT_ENDED_DATES_REVERSED", "EMPLOYMENT_ENDED_DAYS_CHARGED",
  "ASSIGNMENT_ENDED_DATES_REVERSED", "ASSIGNMENT_ENDED_DAYS_CHARGED",
  "POLICY_ARCHIVED_DATES_REVERSED", "POLICY_ARCHIVED_DAYS_CHARGED",
] as const;
type LedgerReason = (typeof LEDGER_REASONS)[number];

/**
 * A policy's balance history, opened from a balance row: what is left, and **Adjust balance** for whoever may
 * (`PEOPLE.TIME_OFF` MANAGE, the endpoint's own gate); a request still waiting, apart on top and not counted; then
 * one line per change, newest first, every period under its year. With no limit: the days taken per year, no balance
 * column, no Adjust.
 */
export const BalanceHistoryDialog: FC<{
  userId: string;
  policy: TimeOffPolicy | undefined;
  /** Every period of this policy the person has. */
  balances: EmployeeTimeOffBalance[];
  /** The one running today — what Adjust changes. */
  current: EmployeeTimeOffBalance | undefined;
  requests: TimeOffRequest[];
  canAdjust: boolean;
  /** The person's first name — the empty state names them; null on their own profile. */
  firstName: string | null;
  /** Why a part of a period was given; null where the reader may not see the date. */
  hiredOn?: string | null;
  lastDay?: string | null;
  onClose: () => void;
}> = ({ userId, policy, balances, current, requests, canAdjust, firstName, hiredOn = null, lastDay = null, onClose }) => {
  const t = useTranslations("leave");
  const { format: formatDayAmount } = useDayAmount();
  const tCalendar = useTranslations("calendar");
  const shortDates = useShortDates();
  const spanText = useLeaveSpanText();
  const unit = balanceUnit(unitOf(policy));
  const unlimited = policy?.unlimitedQuota ?? false;
  const [adjusting, setAdjusting] = useState(false);

  const periods = useMemo(() => [...balances].sort((a, b) => b.periodStart.localeCompare(a.periodStart)), [balances]);
  const queries = useQueries({
    queries: periods.map((b) => ({
      queryKey: getEmployeeTimeOffBalanceTransactionsQueryKey(b.id),
      queryFn: () => employeeTimeOffBalancesService.listTransactions(b.id),
    })),
  });
  const loading = queries.some((q) => q.isLoading);
  // One period that did not load fails the whole list: the rest alone would read as the full history.
  const failed = queries.filter((q) => q.isError && !q.data);

  const history: Period[] = periods.map((balance, i) => {
    let running = 0;
    const rows = (queries[i]?.data ?? []).map((tx) => {
      running += tx.amount;
      return { tx, running };
    });
    return { balance, rows: (lastDay ? withLeavingShare(rows) : rows).reverse() };
  });

  const requestsById = useMemo(() => new Map(requests.map((r) => [r.id, r])), [requests]);
  const waiting = requests.filter((r) => r.policyId === policy?.id && r.status === TimeOffRequestStatus.Pending);
  const tookAny = history.some((p) => p.rows.some((r) => r.tx.type === TimeOffBalanceTransactionType.Usage));

  // A reason the system wrote is a code the screen translates (`BalanceLedgerReasons`); one somebody typed, or one
  // written before the codes, is shown as it is.
  const reasonOf = (raw: string | null | undefined): string | null | undefined =>
    raw && (LEDGER_REASONS as readonly string[]).includes(raw) ? t(`history.reasons.${raw as LedgerReason}`) : raw;

  const periodName = ({ periodStart, periodEnd, year }: EmployeeTimeOffBalance): string =>
    !periodEnd || (periodStart === `${year}-01-01` && periodEnd === `${year}-12-31`) ? String(year) : shortDates.range(periodStart, periodEnd);

  /** "20 of 25 days, because Emma started on 15 Mar"; null for a whole period. */
  const partOf = ({ tx, left }: Row): string | null => {
    const whole = tx.wholeAmount ?? (left ? tx.amount + left : null);
    if (!whole || tx.amount <= 0) return null;
    const cause = left ? "left" : !tx.countedFrom ? "none" : tx.countedFrom === hiredOn ? "started" : hiredOn ? "assigned" : "counted";
    const date = left ? lastDay : tx.countedFrom;
    return t("history.partOf", {
      given: formatDayAmount(tx.amount),
      length: lengthOf(t, whole, unit),
      cause,
      who: firstName ? "they" : "you",
      name: firstName ?? "",
      date: date ? shortDates.date(date) : "",
    });
  };

  const what = (row: Row, balance: EmployeeTimeOffBalance): ReactNode => {
    const { tx } = row;
    const reason = reasonOf(tx.reason);
    switch (tx.type) {
      case TimeOffBalanceTransactionType.Usage: {
        const r = tx.sourceRef ? requestsById.get(tx.sourceRef) : undefined;
        return r
          ? t("history.usage", { dates: spanText(spanOf(r), { weekday: true }) })
          : t("history.usagePlain");
      }
      case TimeOffBalanceTransactionType.Adjustment:
        if (tx.reason === "MOVED_OUT") return reason;
        if (tx.createdByName) {
          return reason
            ? t("history.adjustedBy", { name: tx.createdByName, reason })
            : t("history.adjustedByPlain", { name: tx.createdByName });
        }
        return reason ? t("history.adjustment", { reason }) : t("history.adjustmentPlain");
      case TimeOffBalanceTransactionType.Carryover:
        return tx.reason === "MOVED_IN" ? reason : t("history.carriedOver", { year: String(balance.year - 1) });
      case TimeOffBalanceTransactionType.Accrual:
      {
        const part = partOf(row);
        return (
          <>
            <span className="block font-medium">
              {!tx.reason || tx.reason === "YEARLY_ALLOWANCE" ? t("history.allowance", { period: periodName(balance) }) : reason}
            </span>
            {part ? <span className="block text-label font-normal text-tertiary">{part}</span> : null}
          </>
        );
      }
      case TimeOffBalanceTransactionType.Expiry:
        return t("history.expiry");
      case TimeOffBalanceTransactionType.Reversal:
        return tx.reason === "LEAVE_MOVED" ? reason : t("history.reversal");
    }
  };

  const yearNote = (p: Period, i: number): string | null => {
    if (unlimited) {
      const taken = p.rows.filter((r) => r.tx.type === TimeOffBalanceTransactionType.Usage)
        .reduce((sum, r) => sum - r.tx.amount, 0);
      return t("history.yearTaken", { length: lengthOf(t, taken, unit) });
    }
    if (i === 0 || p.balance === current) return null;
    const newer = history[i - 1]?.balance;
    const length = lengthOf(t, p.balance.currentBalance, unit);
    return newer && newer.carriedOverBalance > 0
      ? t("history.endedWithCarried", { length })
      : t("history.endedWith", { length });
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent size="lg" aria-describedby={undefined} className="max-h-[calc(100vh-2rem)] grid-rows-[auto_auto_minmax(0,1fr)] gap-4 overflow-hidden">
        <DialogTitle className="flex items-center gap-2 font-heading">
          <PolicyMarker color={policy?.color} />
          <span className="truncate">{policy?.name ?? tCalendar("balances.fallbackName")}</span>
        </DialogTitle>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 rounded-card bg-subtle px-5 py-4">
            <div className="flex-1">
              {unlimited ? (
                <>
                  <p className="font-heading text-number text-primary">{t("noLimit")}</p>
                  <p className="text-label font-normal text-tertiary">{t("history.takenWhenNeeded")}</p>
                </>
              ) : (
                <>
                  <p className="font-heading text-number tabular-nums text-primary">{formatDayAmount(current ? leftOf(current) : 0)}</p>
                  <p className="text-label font-normal text-tertiary">{t("left", { unit, count: current ? leftOf(current) : 0 })}</p>
                </>
              )}
            </div>
            {canAdjust && !unlimited && current && !adjusting ? (
              <Button type="button" variant="secondary" onClick={() => setAdjusting(true)}>{t("history.adjust")}</Button>
            ) : null}
          </div>

          {adjusting && current ? (
            <AdjustForm userId={userId} balance={current} unit={unit} onDone={() => setAdjusting(false)} />
          ) : null}

          {waiting.map((r) => (
            <div key={r.id} className="flex items-center gap-2 rounded-tint bg-status-pending-bg px-4 py-2.5 text-body">
              <Icon icon={Clock01Icon} size="sm" className="text-status-pending-icon" />
              <span className="font-medium text-status-pending-text">{t("history.waiting")}</span>
              <span className="min-w-0 flex-1 truncate text-primary">
                {t("history.waitingLine", {
                  dates: spanText(spanOf(r), { weekday: true }),
                  length: lengthOf(t, r.requestedAmount, unit),
                })}
              </span>
              <span className="shrink-0 text-status-pending-text">{t("history.takenOff")}</span>
            </div>
          ))}
        </div>

        <div className="scroll-thumb min-h-0 overflow-y-auto">
          <div className={cn("grid gap-x-4 border-b border-divider pb-2 text-hint font-medium text-tertiary",
            unlimited ? "grid-cols-[72px_88px_1fr]" : "grid-cols-[72px_88px_96px_1fr]")}>
            <span>{t("history.date")}</span>
            <span>{unlimited ? t("history.days") : t("history.change")}</span>
            {unlimited ? null : <span>{t("history.balance")}</span>}
            <span>{t("history.whatHappened")}</span>
          </div>

          {failed.length > 0 ? (
            <ErrorState compact error={failed[0].error} onRetry={() => failed.forEach((q) => void q.refetch())} />
          ) : loading ? (
            <div className="flex flex-col gap-2 pt-3">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-9 w-full" />)}
            </div>
          ) : (
            history.map((p, i) => {
              const note = yearNote(p, i);
              const rows = unlimited ? p.rows.filter((r) => r.tx.type === TimeOffBalanceTransactionType.Usage) : p.rows;
              if (rows.length === 0 && i > 0) return null;
              return (
                <section key={p.balance.id}>
                  <p className="flex items-center gap-2.5 pt-4 pb-2">
                    <span className="inline-flex h-[22px] items-center rounded-pill bg-mist px-2 text-hint font-semibold text-secondary">
                      {p.balance.year}
                    </span>
                    {note ? <span className="text-label font-normal text-tertiary">{note}</span> : null}
                  </p>
                  {rows.map((row) => (
                    <div key={row.tx.id}
                         className={cn("grid items-center gap-x-4 border-b border-divider py-3 text-body",
                           unlimited ? "grid-cols-[72px_88px_1fr]" : "grid-cols-[72px_88px_96px_1fr]")}>
                      <span className="text-tertiary">{shortDates.date(row.tx.effectiveDate, { hideYear: true })}</span>
                      <span className={cn("font-medium", row.tx.amount > 0 ? "text-status-approved-text" : "text-primary")}>
                        {unlimited ? lengthOf(t, row.tx.amount, unit) : signedLengthOf(t, row.tx.amount, unit)}
                      </span>
                      {unlimited ? null : <span className="text-secondary">{lengthOf(t, row.running, unit, row.running < 0 ? "−" : "")}</span>}
                      <span className="flex min-w-0 items-center gap-2 text-primary">
                        <Icon icon={ICON[row.tx.type]} size="sm" className="shrink-0 text-tertiary" />
                        <span className="min-w-0 break-words">{what(row, p.balance)}</span>
                      </span>
                    </div>
                  ))}
                </section>
              );
            })
          )}

          {!loading && failed.length === 0 && !tookAny ? (
            <div className="flex flex-col items-center gap-1.5 pt-6 pb-12 text-center">
              <Illustration scene="time-off-m" size="m" />
              <p className="mt-2 text-card-title text-primary">{t("history.nothingTaken")}</p>
              <p className="text-body text-secondary">
                {firstName ? t("history.nothingTakenText", { name: firstName }) : t("history.nothingTakenTextOwn")}
              </p>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
};

/** Adjusting by hand: + or −, the days, the reason; "Balance after" follows as one types. */
const AdjustForm: FC<{
  userId: string;
  balance: EmployeeTimeOffBalance;
  unit: "hours" | "days";
  onDone: () => void;
}> = ({ userId, balance, unit, onDone }) => {
  const t = useTranslations("leave");
  const tCalendar = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const adjust = useAdjustEmployeeTimeOffBalance();
  const [sign, setSign] = useState<"add" | "deduct">("add");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  // Today by default, past or future: a past date takes its place in the history, a future one waits there.
  const [effectiveDate, setEffectiveDate] = useState(() => isoToday());
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);

  const value = Number(amount);
  const valid = amount.trim() !== "" && Number.isFinite(value) && value > 0;
  const delta = valid ? (sign === "add" ? value : -value) : 0;
  const after = balance.currentBalance + delta;
  const below = belowAllowed(after, delta, balance.lowestAllowed);

  const save = async () => {
    if (adjust.isPending) return;
    setTried(true);
    if (!valid || !reason.trim() || !effectiveDate) return;
    setError(null);
    setDateError(null);
    try {
      await adjust.mutateAsync({
        balanceId: balance.id,
        userId,
        adjustmentAmount: delta,
        reason: reason.trim(),
        effectiveDate,
      });
      await queryClient.invalidateQueries({ queryKey: getEmployeeTimeOffBalanceTransactionsQueryKey(balance.id) });
      showSuccess(t("history.adjusted"));
      onDone();
    } catch (e) {
      const message = e instanceof Error ? e.message : tCalendar("adjustment.failed");
      // A date outside the balance's period is the date's own fault: said under it (ETOBB00010).
      if (codeOf(e) === errorCodes.employeeTimeOffBalance.ADJUSTMENT_DATE_OUTSIDE_PERIOD) setDateError(message);
      else setError(message);
    }
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-3 rounded-card border border-divider p-4"
      onSubmit={(e) => { e.preventDefault(); void save(); }}
    >
      <div className="flex items-start gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="adjust-days">{t("history.days")}<RequiredMark /></Label>
          <div className="flex items-center gap-2">
            <SegmentedControl
              aria-label={t("history.days")}
              fill={false}
              value={sign}
              onChange={setSign}
              options={[
                { value: "add", label: <Icon icon={PlusSignIcon} size="sm" label={t("history.add")} /> },
                { value: "deduct", label: <Icon icon={MinusSignIcon} size="sm" label={t("history.deduct")} /> },
              ]}
            />
            <DecimalInput id="adjust-days" className="w-18" value={amount} onValueChange={setAmount} disabled={adjust.isPending} />
          </div>
          <FieldError>{tried && !valid ? t("history.amountRequired") : null}</FieldError>
        </div>
        <div className="flex w-39 shrink-0 flex-col gap-1.5">
          <Label htmlFor="adjust-date">{t("history.date")}<RequiredMark /></Label>
          <DatePicker
            id="adjust-date"
            value={effectiveDate}
            onChange={(v) => { setEffectiveDate(v); setDateError(null); }}
            disabled={adjust.isPending}
            clearable={false}
            withWeekday
            invalid={Boolean(dateError) || (tried && !effectiveDate)}
          />
          <FieldError>{dateError ?? (tried && !effectiveDate ? tCommon("validation.required") : null)}</FieldError>
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="adjust-reason">{t("history.reason")}<RequiredMark /></Label>
          <Input id="adjust-reason" value={reason} onChange={(e) => setReason(e.currentTarget.value)} disabled={adjust.isPending} />
          <FieldError>{tried && !reason.trim() ? t("history.reasonRequired") : null}</FieldError>
        </div>
      </div>
      {below > 0 ? (
        <InlineAlert tone="pending" icon={Alert02Icon}>{t("belowAllowed", { count: below, unit })}</InlineAlert>
      ) : null}
      <FormError message={error} />
      <div className="flex items-center gap-2">
        <p className="mr-auto text-label font-normal text-secondary">
          {t.rich("history.after", {
            value: lengthOf(t, after, unit, after < 0 ? "−" : ""),
            b: (chunks) => <span className="font-medium text-primary">{chunks}</span>,
          })}
        </p>
        <Button type="button" variant="secondary" size="sm" onClick={onDone} disabled={adjust.isPending}>
          {tCommon("actions.cancel")}
        </Button>
        <Button type="submit" size="sm" loading={adjust.isPending}>
          {tCommon("actions.save")}
        </Button>
      </div>
    </form>
  );
};

/** The backend's error code a refused action carried, when it did. */
const codeOf = (e: unknown): string | undefined =>
  typeof e === "object" && e !== null && "code" in e && typeof (e as { code: unknown }).code === "string"
    ? (e as { code: string }).code
    : undefined;
