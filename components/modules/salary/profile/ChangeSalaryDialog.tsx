"use client";

import { errorCodes } from "@/lib/errors/codes";
import { useEffect, useId, useMemo, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Textarea } from "@/components/desact/textarea";
import { Banner } from "@/components/desact/alert";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { FormError } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { useSalaryDate } from "../lib/useSalaryDate";
import { cn } from "@/lib/cn";
import type { SalaryBasis, SalaryExtraDTO, SalaryReason, SalaryRowDTO, SalaryScheduledDTO } from "@/models/salary";
import { useMoney } from "../hideAmounts";
import { MoneyInput, parseAmount } from "../components/MoneyInput";
import { SalaryDialogHeader } from "../components/SalaryDialogHeader";
import { TrendArrow } from "../components/TrendArrow";
import { useCreateSalaryChange, useDeleteSalaryExtra, useUpdateSalaryChange, useUpdateSalaryExtra } from "../hooks/useSalaryQueries";
import { salaryBefore } from "../lib/scheduled";
import { dayBefore, endBefore, extrasInOtherCurrencyOn, percentagesOn } from "./oldCurrencyExtras";
import { ActionError } from "@/lib/errors/ActionError";
import { changedFields } from "@/lib/changedFields";

/** The seven reasons for a change, in that order. */
export const SALARY_REASONS: SalaryReason[] = [
  "ANNUAL_REVIEW",
  "PROMOTION",
  "NEW_ROLE",
  "MARKET_ADJUSTMENT",
  "CHANGE_OF_HOURS",
  "CORRECTION",
  "OTHER",
];

/** A change's percentage against the salary it follows, rounded half-up to one decimal — as the server does. */
export const changePercent = (before: number, after: number): number => {
  // By size, so a cut rounds as a raise does: `Math.round` alone takes a half towards zero below it.
  const tenths = Math.round((Math.abs(after - before) * 1000) / before);
  return (after < before && tenths > 0 ? -tenths : tenths) / 10;
};

export type ChangeMode = { kind: "new" } | { kind: "first" } | { kind: "edit"; change: SalaryScheduledDTO };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  firstName: string;
  mode: ChangeMode;
  current: SalaryRowDTO | null;
  /** Every change ahead: a new or moved one is compared with the salary just before its date. */
  scheduled: SalaryScheduledDTO[];
  /** The company's currency, pre-set for a person's first salary. */
  defaultCurrency: string | null;
  /** What is paid on top: a new currency is refused while one in the old is still paid, and listed here to end. */
  extras: SalaryExtraDTO[];
};

/**
 * Change salary, Add salary and Edit scheduled change — one window. A date ahead schedules the change, beside any others
 * ahead; a date already taken by one is refused at the date. Across currencies no % is shown.
 */
export function ChangeSalaryDialog({ open, onOpenChange, userId, firstName, mode, current, scheduled, defaultCurrency, extras }: Props) {
  const t = useTranslations("salary");
  const formatDate = useSalaryDate();
  const { money, salary, percent } = useMoney();
  const today = useCompanyToday();
  const ids = { amount: useId(), from: useId(), why: useId(), note: useId() };
  const create = useCreateSalaryChange(userId);
  const update = useUpdateSalaryChange(userId);
  const endExtra = useUpdateSalaryExtra(userId);
  const removeExtra = useDeleteSalaryExtra(userId);

  const initial = useMemo(() => {
    if (mode.kind === "edit") {
      const c = mode.change;
      return { amount: String(c.amount), currency: c.currency, basis: c.basis, from: c.effectiveFrom, reason: c.reason, note: c.note ?? "" };
    }
    return {
      amount: "",
      currency: current?.currency ?? defaultCurrency,
      basis: (current?.basis ?? "MONTH") as SalaryBasis,
      from: today,
      reason: null as SalaryReason | null,
      note: "",
    };
  }, [mode, current, defaultCurrency, today]);

  const [amount, setAmount] = useState(initial.amount);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const [currency, setCurrency] = useState<string | null>(initial.currency);
  const [basis, setBasis] = useState<SalaryBasis>(initial.basis);
  const [from, setFrom] = useState(initial.from);
  const [reason, setReason] = useState<SalaryReason | null>(initial.reason);
  const [note, setNote] = useState(initial.note);
  const [tried, setTried] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmClose, setConfirmClose] = useState(false);
  // The server refused the new currency, or pay by the hour, over extras still paid the old way; they are listed to end.
  const [refusedOver, setRefusedOver] = useState<"currency" | "basis" | null>(null);
  const [ending, setEnding] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setAmount(initial.amount);
    setCurrency(initial.currency);
    setBasis(initial.basis);
    setFrom(initial.from);
    setReason(initial.reason);
    setNote(initial.note);
    setTried(false);
    setServerError(null);
    setFieldErrors({});
    setRefusedOver(null);
  }, [open, initial]);

  // The salary this change follows: on a date ahead, the change scheduled before it if there is one.
  const previous = from > today ? salaryBefore({ current, scheduled }, from, mode.kind === "edit" ? mode.change.id : undefined) : current;
  const first = mode.kind === "first" || previous === null;
  const parsed = parseAmount(amount);
  const ahead = from > today;
  const dirty =
    amount !== initial.amount || currency !== initial.currency || basis !== initial.basis || from !== initial.from || reason !== initial.reason || note !== initial.note;
  const busy = create.isPending || update.isPending;

  const errors = {
    amount: tried && parsed === null ? t("change.enterAmount") : fieldErrors.amount,
    currency: tried && !currency ? t("change.pickCurrency") : fieldErrors.currency,
    from: tried && !from ? t("change.pickDate") : fieldErrors.effectiveFrom,
    reason: tried && !first && !reason ? t("change.pickReason") : fieldErrors.reason,
    note: fieldErrors.note,
    basis: fieldErrors.basis,
  };

  const requestClose = () => {
    if (busy) return;
    if (dirty) setConfirmClose(true);
    else onOpenChange(false);
  };

  const submit = async () => {
    setTried(true);
    setServerError(null);
    setFieldErrors({});
    setRefusedOver(null);
    if (parsed === null || !currency || !from || (!first && !reason)) return;
    const body = {
      amount: parsed,
      currency,
      basis,
      effectiveFrom: from,
      reason: first ? null : reason,
      note: note.trim() || null,
    };
    try {
      if (mode.kind === "edit") {
        await update.mutateAsync({ userId, changeId: mode.change.id, version: mode.change.version, ...body });
        showSuccess(from > today ? t("change.toastScheduled") : t("change.toastChanged"));
      } else {
        const result = await create.mutateAsync({ userId, ...body });
        showSuccess(first ? t("change.toastAdded") : result.scheduled ? t("change.toastScheduled") : t("change.toastChanged"));
      }
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ActionError && error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setFieldErrors(error.fieldErrors);
        setRefusedOver(
          error.code === errorCodes.salary.CURRENCY_CHANGE_WITH_EXTRAS ? "currency"
            : error.code === errorCodes.salary.HOURLY_WITH_PERCENTAGE ? "basis" : null,
        );
      } else {
        setServerError(messageForError(error));
      }
    }
  };

  const inTheWay = !from ? []
    : refusedOver === "currency" && currency ? extrasInOtherCurrencyOn(extras, currency, from)
    : refusedOver === "basis" ? percentagesOn(extras, from) : [];

  const takeOutOfTheWay = async (extra: SalaryExtraDTO) => {
    if (!from || ending) return;
    setEnding(extra.id);
    try {
      const how = endBefore(extra, from);
      if (how.kind === "end") await endExtra.mutateAsync({ userId, extraId: extra.id, ...how.write });
      else await removeExtra.mutateAsync({ userId, extraId: extra.id });
      showSuccess(t("change.oldCurrencyExtras.ended", { name: extra.name }));
      // The last one out of the way, nothing is refused any more: the next save says for itself.
      if (inTheWay.every((e) => e.id === extra.id)) {
        setRefusedOver(null);
        setFieldErrors(({ currency: _currency, basis: _basis, ...rest }) => rest);
      }
    } catch (error) {
      setServerError(messageForError(error));
    } finally {
      setEnding(null);
    }
  };

  const before = previous ? { amount: previous.amount, currency: previous.currency, basis: previous.basis } : null;
  const after = parsed !== null && currency ? { amount: parsed, currency, basis } : null;
  const comparable = before && after && before.currency === after.currency && before.basis === after.basis;
  const agreed = (value: { amount: number; currency: string; basis: SalaryBasis }) =>
    value.basis === "HOUR" ? salary(value) : money(value, { cents: true });
  const pct = comparable && before && after ? changePercent(before.amount, after.amount) : null;
  const yearly = after && basis === "MONTH" ? money({ amount: after.amount * 12, currency: after.currency }) : null;

  const info = (() => {
    if (!after) return null;
    const amountText = agreed(after);
    if (first) return t("change.infoFirst", { name: firstName, amount: amountText, date: formatDate(from) });
    const currentText = before ? agreed(before) : "";
    if (before && after.currency !== before.currency) {
      return t("change.infoNewCurrency", { name: firstName, currency: after.currency, date: formatDate(from), current: currentText });
    }
    if (ahead) return t("change.infoScheduled", { date: formatDate(from), name: firstName, current: currentText });
    if (from === today) return t("change.infoToday", { name: firstName, amount: amountText, date: formatDate(from, { hideYear: true }) });
    return t("change.infoPast", { name: firstName, amount: amountText, date: formatDate(from) });
  })();

  const title = mode.kind === "edit" ? t("change.editTitle") : first ? t("change.firstTitle") : t("change.title");
  const amountLabel = first
    ? basis === "HOUR" ? t("change.firstHourly") : t("change.firstMonthly")
    : basis === "HOUR" ? t("change.newHourly") : t("change.newMonthly");

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}>
        <DialogContent ref={leaveFormRef} frame="simple">
          <form
            noValidate
            className="flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <SalaryDialogHeader title={title} />
            <DialogDescription className="sr-only">{title}</DialogDescription>
            <FormError message={serverError} />

            <div className="flex flex-col gap-1.5">
              <RequiredLabel required>{t("change.paidBy")}</RequiredLabel>
              <SegmentedControl<SalaryBasis>
                aria-label={t("change.paidBy")}
                value={basis}
                onChange={setBasis}
                options={[
                  { value: "MONTH", label: t("change.basis.MONTH") },
                  { value: "HOUR", label: t("change.basis.HOUR") },
                ]}
              />
              <FieldError>{errors.basis}</FieldError>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex min-w-0 flex-col gap-1.5">
                <RequiredLabel htmlFor={ids.amount} required>{amountLabel}</RequiredLabel>
                <MoneyInput
                  id={ids.amount}
                  amount={amount}
                  onAmountChange={setAmount}
                  currency={currency}
                  onCurrencyChange={setCurrency}
                  invalid={Boolean(errors.amount || errors.currency)}
                  currencyLabel={t("currency.label")}
                />
                <FieldError>{errors.amount ?? errors.currency}</FieldError>
              </div>
              <div className="flex min-w-0 flex-col gap-1.5">
                <RequiredLabel htmlFor={ids.from} required>{t("change.from")}</RequiredLabel>
                <DatePicker id={ids.from} value={from} onChange={setFrom} clearable={false} invalid={Boolean(errors.from)} />
                <FieldError>{errors.from}</FieldError>
              </div>
              {/* Across both columns: an extra's name and its amount need the room the date column leaves. */}
              {inTheWay.length > 0 && from ? (
                <ul className="col-span-2 flex flex-col gap-1">
                  {inTheWay.map((extra) => {
                    const how = endBefore(extra, from);
                    return (
                      <li key={extra.id} className="flex items-center gap-2 text-label">
                        <span className="min-w-0 flex-1 truncate text-primary">
                          {extra.name}
                          {extra.amount !== null && extra.currency ? (
                            <span className="text-tertiary"> · {money({ amount: extra.amount, currency: extra.currency }, { cents: true })}</span>
                          ) : null}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          loading={ending === extra.id}
                          disabled={ending !== null && ending !== extra.id}
                          onClick={() => void takeOutOfTheWay(extra)}
                        >
                          {how.kind === "end"
                            ? t("change.oldCurrencyExtras.endOn", { date: formatDate(dayBefore(from)) })
                            : t("change.oldCurrencyExtras.remove")}
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>

            {!first && before && after ? (
              <div className="flex items-center gap-3 rounded-task-column bg-accent-subtle px-4 py-3.5">
                <span className="text-body text-tertiary line-through">{agreed(before)}</span>
                <Icon icon={ArrowRight01Icon} size="sm" className="text-primary" />
                <span className="font-heading text-section-title text-primary tabular-nums">{agreed(after)}</span>
                {pct !== null && pct !== 0 ? (
                  <span className="inline-flex h-6 items-center gap-1 rounded-pill bg-card px-2 text-hint font-semibold text-accent-text">
                    <TrendArrow up={pct > 0} />
                    {percent(pct)}
                  </span>
                ) : before.currency !== after.currency ? (
                  <span className="inline-flex h-6 items-center rounded-pill bg-card px-2 text-hint font-semibold text-accent-text">
                    {t("panel.newCurrency")}
                  </span>
                ) : null}
                <span className="flex-1" />
                {yearly ? <span className="text-label font-normal text-secondary">{t("change.perYear", { amount: yearly })}</span> : null}
              </div>
            ) : null}

            {first ? null : (
              <div className="flex flex-col gap-1.5">
                <RequiredLabel htmlFor={ids.why} required>{t("change.why")}</RequiredLabel>
                <ChoiceMenu<SalaryReason | null>
                  label={t("change.why")}
                  className="w-(--radix-dropdown-menu-trigger-width)"
                  options={SALARY_REASONS.map((r) => ({ value: r, label: t(`change.reason.${r}`) }))}
                  value={reason}
                  onChange={setReason}
                  trigger={
                    <button
                      id={ids.why}
                      type="button"
                      className={cn(
                        "flex h-9 w-full items-center gap-2 rounded-control border border-strong bg-card px-3 text-left text-body outline-none",
                        "hover:bg-subtle focus-visible:border-accent focus-visible:shadow-focus",
                        errors.reason && "border-danger",
                      )}
                    >
                      <span className={cn("min-w-0 flex-1 truncate", reason ? "text-primary" : "text-tertiary")}>
                        {reason ? t(`change.reason.${reason}`) : t("change.pickReason")}
                      </span>
                      <Icon icon={ArrowDown01Icon} size="sm" className="text-primary" />
                    </button>
                  }
                />
                <FieldError>{errors.reason}</FieldError>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <RequiredLabel htmlFor={ids.note}>{t("change.note")}</RequiredLabel>
              <Textarea
                id={ids.note}
                value={note}
                onChange={(e) => setNote(e.currentTarget.value)}
                placeholder={t("change.notePlaceholder")}
                rows={3}
                aria-invalid={Boolean(errors.note) || undefined}
              />
              <FieldError>{errors.note}</FieldError>
            </div>

            {info ? <Banner className="text-label">{info}</Banner> : null}

            <div className="flex justify-end gap-2">
              <DialogCancel variant="ghost" onClick={requestClose}>
                {t("change.cancel")}
              </DialogCancel>
              <Button type="submit" loading={busy}>
                {ahead ? t("change.schedule") : t("change.save")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        onSaveAction={() => submitFormIn(leaveFormRef)}
        isOpen={confirmClose}
        changes={changedFields<object>(initial, { amount, currency, basis, from, reason, note }).length}
        onCancelAction={() => setConfirmClose(false)}
        onConfirmAction={() => {
          setConfirmClose(false);
          onOpenChange(false);
        }}
      />
    </>
  );
}
