"use client";

import { useEffect, useId, useMemo, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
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
import { isoToDate, useDisplayLanguage } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { ExtraFrequency, ExtraPercentOf, SalaryExtraDTO, SalaryHistoryPointDTO, SalaryRowDTO } from "@/models/salary";
import { useMoney } from "../hideAmounts";
import { MoneyInput, parseAmount } from "../components/MoneyInput";
import { SalaryDialogHeader } from "../components/SalaryDialogHeader";
import { salaryOn } from "../lib/scheduled";
import { useCreateSalaryExtra, useUpdateSalaryExtra } from "../hooks/useSalaryQueries";
import { ActionError } from "@/lib/errors/ActionError";
import { changedFields } from "@/lib/changedFields";

export const FREQUENCIES: ExtraFrequency[] = ["MONTH", "QUARTER", "YEAR", "ONCE"];

/** Payments in a year by how often: a once-only extra is shown as itself, not as a year. */
export const PAYMENTS_A_YEAR: Record<ExtraFrequency, number> = { MONTH: 12, QUARTER: 4, YEAR: 1, ONCE: 1 };

/** One payment of a percentage extra at today's salary: of the yearly (monthly × 12) or the monthly salary. */
export const percentPayment = (percent: number, of: ExtraPercentOf, monthly: number): number =>
  (percent / 100) * (of === "YEARLY" ? monthly * 12 : monthly);

/** A typed percentage: more than 0, at most 1000, two decimals (SAL00015). */
export const parsePercent = (text: string): number | null => {
  const s = text.replace(",", ".").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return n > 0 && n <= 1000 ? n : null;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  firstName: string;
  /** The row being edited; none to add. */
  extra: SalaryExtraDTO | null;
  current: SalaryRowDTO | null;
  /** Every salary of the person, scheduled ones too: the extra is paid in the currency in force on its start. */
  history: SalaryHistoryPointDTO[];
  defaultCurrency: string | null;
};

/**
 * Add a bonus or allowance, and its Edit: what, how often, an amount or a percentage, from, until, with the yearly sum
 * live under it. An amount is paid in the salary's currency — the field offers no other, and the server takes the
 * salary's in force on the extra's start (SAL00020 refuses any other). A percentage needs a monthly salary
 * (SAL00016), so it is offered only then.
 */
export function ExtraDialog({ open, onOpenChange, userId, firstName, extra, current, history, defaultCurrency }: Props) {
  const t = useTranslations("salary");
  const language = useDisplayLanguage();
  const today = useCompanyToday();
  const { money } = useMoney();
  const ids = { name: useId(), detail: useId(), amount: useId(), from: useId(), until: useId(), amountFrom: useId() };
  const create = useCreateSalaryExtra(userId);
  const update = useUpdateSalaryExtra(userId);
  const percentAllowed = current?.basis === "MONTH";

  const initial = useMemo(
    () => ({
      name: extra?.name ?? "",
      detail: extra?.detail ?? "",
      frequency: extra?.frequency ?? ("MONTH" as ExtraFrequency),
      usePercent: extra ? extra.percent !== null : false,
      amount: extra?.amount != null ? String(extra.amount) : "",
      percent: extra?.percent != null ? String(extra.percent) : "",
      percentOf: extra?.percentOf ?? ("YEARLY" as ExtraPercentOf),
      from: extra?.from ?? today,
      until: extra?.until ?? "",
      amountFrom: today,
    }),
    [extra, today],
  );

  const [form, setForm] = useState(initial);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const [tried, setTried] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmClose, setConfirmClose] = useState(false);
  useEffect(() => {
    if (!open) return;
    setForm(initial);
    setTried(false);
    setServerError(null);
    setFieldErrors({});
  }, [open, initial]);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));
  const currency = salaryOn({ current, history }, form.from || today)?.currency ?? defaultCurrency;
  const amount = parseAmount(form.amount);
  const percent = parsePercent(form.percent);
  const once = form.frequency === "ONCE";
  // A repeating extra that has begun: its new amount is paid from a day, and what was paid before stays.
  const newAmount = extra !== null && !once && form.frequency === extra.frequency && form.from === extra.from && extra.from < today
    && (form.usePercent
      ? percent !== extra.percent || form.percentOf !== extra.percentOf
      : amount !== extra.amount);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const busy = create.isPending || update.isPending;

  const errors = {
    name: tried && !form.name.trim() ? t("extra.enterName") : fieldErrors.name,
    detail: fieldErrors.detail,
    amount: form.usePercent ? undefined : tried && (amount === null || !currency) ? t("extra.enterAmount") : fieldErrors.amount ?? fieldErrors.currency,
    percent: form.usePercent ? (tried && percent === null ? t("extra.enterPercent") : fieldErrors.percent) : undefined,
    from: tried && !form.from ? t("extra.pickDate") : fieldErrors.from,
    until: fieldErrors.until,
    amountFrom: tried && newAmount && !form.amountFrom ? t("extra.pickDate") : fieldErrors.amountFrom,
  };

  // The live line under the form ("€1,440 a year. Paid with Kate’s salary from December.").
  const paidFrom = newAmount ? form.amountFrom : form.from;
  const month = paidFrom ? new Intl.DateTimeFormat(language, { month: "long" }).format(isoToDate(paidFrom)) : "";
  const hint = (() => {
    if (form.usePercent) {
      const salary = salaryOn({ current, history }, form.from > today ? form.from : today);
      if (percent === null || salary?.basis !== "MONTH") return null;
      const payment = percentPayment(percent, form.percentOf, salary.amount);
      const sum = once ? payment : payment * PAYMENTS_A_YEAR[form.frequency];
      return t("extra.hintPercent", { amount: money({ amount: sum, currency: salary.currency }), name: firstName });
    }
    if (amount === null || !currency) return null;
    if (once) return t("extra.hintOnce", { amount: money({ amount, currency }, { cents: true }), name: firstName, month });
    return t("extra.hintYearly", {
      amount: money({ amount: amount * PAYMENTS_A_YEAR[form.frequency], currency }),
      name: firstName,
      month,
    });
  })();

  const requestClose = () => {
    if (busy) return;
    if (dirty) setConfirmClose(true);
    else onOpenChange(false);
  };

  const submit = async () => {
    setTried(true);
    setServerError(null);
    setFieldErrors({});
    if (!form.name.trim() || !form.from || (newAmount && !form.amountFrom)) return;
    if (form.usePercent ? percent === null : amount === null || !currency) return;
    const body = {
      name: form.name.trim(),
      detail: form.detail.trim() || null,
      frequency: form.frequency,
      amount: form.usePercent ? null : amount,
      // Not sent: the server pays it in the salary's currency on its start.
      currency: null,
      percent: form.usePercent ? percent : null,
      percentOf: form.usePercent ? form.percentOf : null,
      from: form.from,
      until: once ? null : form.until || null,
    };
    try {
      if (extra) {
        await update.mutateAsync({ userId, extraId: extra.id, version: extra.version, amountFrom: newAmount ? form.amountFrom : null, ...body });
        showSuccess(t("extra.toastSaved"));
      } else {
        await create.mutateAsync({ userId, ...body });
        showSuccess(t("extra.toastAdded", { name: body.name }));
      }
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ActionError && error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setFieldErrors(error.fieldErrors);
      } else {
        setServerError(messageForError(error));
      }
    }
  };

  const title = extra ? t("extra.editTitle") : t("extra.addTitle");
  const switchLink = (label: string, toPercent: boolean) => (
    <button
      type="button"
      onClick={() => set("usePercent", toPercent)}
      className="self-start text-label font-medium text-accent-text outline-none hover:underline focus-visible:underline"
    >
      {label}
    </button>
  );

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
              <RequiredLabel htmlFor={ids.name} required>{t("extra.what")}</RequiredLabel>
              <Input id={ids.name} value={form.name} onChange={(e) => set("name", e.currentTarget.value)} aria-invalid={Boolean(errors.name) || undefined} />
              <FieldError>{errors.name}</FieldError>
            </div>
            <div className="flex flex-col gap-1.5">
              <RequiredLabel htmlFor={ids.detail}>{t("extra.detail")}</RequiredLabel>
              <Input id={ids.detail} value={form.detail} onChange={(e) => set("detail", e.currentTarget.value)} aria-invalid={Boolean(errors.detail) || undefined} />
              <FieldError>{errors.detail}</FieldError>
            </div>

            <div className="flex flex-col gap-1.5">
              <RequiredLabel required>{t("extra.howOften")}</RequiredLabel>
              <SegmentedControl<ExtraFrequency>
                aria-label={t("extra.howOften")}
                value={form.frequency}
                onChange={(v) => set("frequency", v)}
                options={FREQUENCIES.map((f) => ({ value: f, label: t(`extra.frequency.${f}`) }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex min-w-0 flex-col gap-1.5">
                <RequiredLabel htmlFor={ids.amount} required>{t("extra.amount")}</RequiredLabel>
                {form.usePercent ? (
                  <div
                    className={cn(
                      "flex h-9 w-full items-center gap-2 rounded-control border border-strong bg-card px-3 text-body hover:bg-subtle",
                      "focus-within:border-accent focus-within:shadow-focus",
                      errors.percent && "border-danger",
                    )}
                  >
                    <input
                      id={ids.amount}
                      inputMode="decimal"
                      value={form.percent}
                      onChange={(e) => set("percent", e.currentTarget.value)}
                      aria-invalid={Boolean(errors.percent) || undefined}
                      className="w-10 min-w-0 bg-transparent text-primary tabular-nums outline-none"
                    />
                    <span className="text-tertiary">%</span>
                    <ChoiceMenu<ExtraPercentOf>
                      label={t("extra.percentOf")}
                      align="end"
                      options={(["YEARLY", "MONTHLY"] as ExtraPercentOf[]).map((o) => ({ value: o, label: t(`extra.base.${o}`) }))}
                      value={form.percentOf}
                      onChange={(v) => set("percentOf", v)}
                      trigger={
                        <button type="button" className="ml-auto flex min-w-0 items-center gap-1 text-primary outline-none focus-visible:underline">
                          <span className="truncate">{t(`extra.of.${form.percentOf}`)}</span>
                          <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 shrink-0" />
                        </button>
                      }
                    />
                  </div>
                ) : (
                  <MoneyInput
                    id={ids.amount}
                    amount={form.amount}
                    onAmountChange={(v) => set("amount", v)}
                    currency={currency}
                    invalid={Boolean(errors.amount)}
                    currencyLabel={t("currency.label")}
                  />
                )}
                <FieldError>{errors.amount ?? errors.percent}</FieldError>
                {percentAllowed
                  ? form.usePercent
                    ? switchLink(t("extra.useAmount"), false)
                    : switchLink(t("extra.usePercent"), true)
                  : null}
              </div>
              <div className="flex min-w-0 flex-col gap-1.5">
                <RequiredLabel htmlFor={ids.from} required>{t("extra.from")}</RequiredLabel>
                <DatePicker id={ids.from} value={form.from} onChange={(v) => set("from", v)} clearable={false} invalid={Boolean(errors.from)} />
                <FieldError>{errors.from}</FieldError>
              </div>
            </div>

            {newAmount ? (
              <div className="flex flex-col gap-1.5">
                <RequiredLabel htmlFor={ids.amountFrom} required>{t("extra.amountFrom")}</RequiredLabel>
                <DatePicker
                  id={ids.amountFrom}
                  value={form.amountFrom}
                  onChange={(v) => set("amountFrom", v)}
                  min={extra.from}
                  clearable={false}
                  invalid={Boolean(errors.amountFrom)}
                />
                <FieldError>{errors.amountFrom}</FieldError>
              </div>
            ) : null}

            {once ? null : (
              <div className="flex flex-col gap-1.5">
                <RequiredLabel htmlFor={ids.until}>{t("extra.until")}</RequiredLabel>
                <DatePicker
                  id={ids.until}
                  value={form.until}
                  onChange={(v) => set("until", v)}
                  min={form.from || undefined}
                  placeholder={t("extra.noEnd")}
                  invalid={Boolean(errors.until)}
                />
                <FieldError>{errors.until}</FieldError>
              </div>
            )}

            {hint ? <Banner className="text-label">{hint}</Banner> : null}

            <div className="flex justify-end gap-2">
              <DialogCancel variant="ghost" onClick={requestClose}>
                {t("extra.cancel")}
              </DialogCancel>
              <Button type="submit" loading={busy}>
                {extra ? t("extra.save") : t("extra.add")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        onSaveAction={() => submitFormIn(leaveFormRef)}
        isOpen={confirmClose}
        changes={changedFields(initial, form).length}
        onCancelAction={() => setConfirmClose(false)}
        onConfirmAction={() => {
          setConfirmClose(false);
          onOpenChange(false);
        }}
      />
    </>
  );
}
