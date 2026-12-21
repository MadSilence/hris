"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { DatePicker } from "@/components/ui/DatePicker";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useLeaveTypes } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes";
import { useDateFormatter, useDisplayLocale } from "@/lib/date";
import { LeaveTypeStatus } from "@/models/timeOff";
import {
  differsFromCompany,
  overtimeChanged,
  type OvertimeDraft,
  type OvertimePaidAs,
  type OvertimePayKind,
  type OvertimeProblem,
  type OvertimeTerms,
  type PersonOvertime,
} from "@/models/salary";
import { RecordRow } from "../SectionCard";

type OvertimeField = Exclude<OvertimeProblem, null> | "from";

const formatNumber = (value: number | null, locale: string | undefined) =>
  value == null ? "" : new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);

/** "1.5× the hourly rate · paid as money", "1.5 h off for each hour · Annual leave", "Not paid". */
export const useOvertimePayText = () => {
  const t = useTranslations("organization");
  const locale = useDisplayLocale();
  return (terms: OvertimeTerms, currency: string | null): string => {
    if (!terms.eligible) return t("profile.overtime.view.notEligible");
    const value = formatNumber(terms.paidAs === "TIME_OFF" ? terms.timeOffRatio : terms.payValue, locale);
    switch (terms.paidAs) {
      case "MONEY": {
        const pay = terms.payKind === "PERCENT"
          ? t("profile.overtime.view.percent", { value })
          : terms.payKind === "FIXED"
            ? t("profile.overtime.view.fixed", { value, currency: currency ?? "" })
            : t("profile.overtime.view.rate", { value });
        return t("profile.overtime.view.money", { pay });
      }
      case "TIME_OFF":
        return t("profile.overtime.view.timeOff", { value, leaveType: terms.leaveTypeName ?? "" });
      default:
        return t("profile.overtime.notPaid");
    }
  };
};

/**
 * The Payroll card's overtime: the pay schedule, whether the person may work overtime and how it is given back. Read,
 * it says whose rule it is and what is planned; in Edit (`draft` set) the person's terms are fields, a line says when
 * they have become an exception to the company's rule, and changed terms ask which day they start from.
 */
export const OvertimeRows: React.FC<{
  overtime: PersonOvertime;
  firstName: string;
  draft: OvertimeDraft | null;
  onDraftChange: (draft: OvertimeDraft) => void;
  errors: Partial<Record<OvertimeField, string>>;
  /** The day the changed terms start from, and its setter. */
  from: string;
  onFromChange: (from: string) => void;
  /** Takes back the person's planned change; absent for a reader who may not change their pay. */
  onCancelPlanned?: () => void;
}> = ({ overtime, firstName, draft, onDraftChange, errors, from, onFromChange, onCancelPlanned }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const payText = useOvertimePayText();
  const formatDate = useDateFormatter();
  const planned = overtime.planned;

  const paySchedule = (
    <RecordRow label={t("profile.overtime.paySchedule")}>
      {overtime.paySchedule === "MONTHLY" ? t("profile.overtime.monthly") : overtime.paySchedule}
    </RecordRow>
  );

  if (!draft) {
    const terms = overtime.effective;
    return (
      <>
        {paySchedule}
        <RecordRow label={t("profile.overtime.eligible")}>
          {terms.eligible ? tCommon("values.yes") : tCommon("values.no")}
        </RecordRow>
        {terms.eligible && (
          <RecordRow label={t("profile.overtime.pay")}>
            {payText(terms, overtime.currency)}
            <span className="font-normal text-tertiary">
              {" · "}
              {overtime.followsCompany ? t("profile.overtime.companyDefault") : t("profile.overtime.onlyFor", { name: firstName })}
            </span>
          </RecordRow>
        )}
        {planned && (
          <RecordRow label={t("profile.overtime.planned", { date: formatDate(planned.from, { style: "medium" }) })}>
            <span className="inline-flex flex-wrap items-center gap-x-2">
              <span>
                {payText(planned.terms, overtime.currency)}
                {planned.ofCompany && (
                  <span className="font-normal text-tertiary">{" · "}{t("profile.overtime.companyDefault")}</span>
                )}
              </span>
              {!planned.ofCompany && onCancelPlanned && (
                <Button type="button" variant="ghost" size="sm" onClick={onCancelPlanned} data-test="overtime-cancel-planned">
                  {t("profile.overtime.cancelPlanned")}
                </Button>
              )}
            </span>
          </RecordRow>
        )}
      </>
    );
  }

  const set = (patch: Partial<OvertimeDraft>) => onDraftChange({ ...draft, ...patch });
  const yesNo = [
    { value: "yes", label: tCommon("values.yes") },
    { value: "no", label: tCommon("values.no") },
  ];
  const paidAsOptions: { value: OvertimePaidAs; label: string }[] = [
    { value: "MONEY", label: t("profile.overtime.money") },
    { value: "TIME_OFF", label: t("profile.overtime.timeOff") },
    { value: "NOT_PAID", label: t("profile.overtime.notPaid") },
  ];

  return (
    <>
      {paySchedule}
      <RecordRow label={t("profile.overtime.eligible")} state="edit">
        <SegmentedControl
          aria-label={t("profile.overtime.eligible")}
          options={yesNo}
          value={draft.eligible ? "yes" : "no"}
          onChange={(v) => set({ eligible: v === "yes", paidAs: draft.paidAs ?? (v === "yes" ? "MONEY" : null) })}
          fill={false}
        />
      </RecordRow>
      {draft.eligible && (
        <RecordRow label={t("profile.overtime.paidAs")} state="edit">
          <SegmentedControl
            aria-label={t("profile.overtime.paidAs")}
            options={paidAsOptions}
            value={draft.paidAs}
            onChange={(paidAs) => set({ paidAs })}
            fill={false}
          />
        </RecordRow>
      )}
      {draft.eligible && draft.paidAs === "MONEY" && (
        <MoneyRow draft={draft} currency={overtime.currency} error={errors.payValue ?? errors.payKind} onChange={set}/>
      )}
      {draft.eligible && draft.paidAs === "TIME_OFF" && (
        <TimeOffRows draft={draft} errors={errors} onChange={set}/>
      )}
      {overtimeChanged(draft, overtime) && (
        <RecordRow label={t("profile.overtime.from")} state="edit" invalid={Boolean(errors.from)} fieldId="overtime:from">
          <DatePicker
            ariaLabel={t("profile.overtime.from")}
            value={from}
            onChange={onFromChange}
            min={overtime.earliestFrom ?? undefined}
            clearable={false}
            invalid={Boolean(errors.from)}
          />
          <FieldError>{errors.from}</FieldError>
        </RecordRow>
      )}
      {overtimeChanged(draft, overtime) && planned && !planned.ofCompany && from <= planned.from && (
        <RecordRow label="" state="note">
          {t("profile.overtime.replacesPlanned", { date: formatDate(planned.from, { style: "medium" }) })}
        </RecordRow>
      )}
      {differsFromCompany(draft, overtime) && (
        <RecordRow label="" state="note">
          {t("profile.overtime.exception", { name: firstName })}
        </RecordRow>
      )}
    </>
  );
};

const MoneyRow: React.FC<{
  draft: OvertimeDraft;
  currency: string | null;
  error?: string;
  onChange: (patch: Partial<OvertimeDraft>) => void;
}> = ({ draft, currency, error, onChange }) => {
  const t = useTranslations("organization");
  const kinds: { value: OvertimePayKind; label: string }[] = [
    { value: "RATE", label: t("profile.overtime.rateUnit") },
    { value: "PERCENT", label: t("profile.overtime.percentUnit") },
    // A fixed amount is paid in the salary's currency: without a salary there is nothing to pay it in.
    ...(currency || draft.payKind === "FIXED"
      ? [{ value: "FIXED" as const, label: t("profile.overtime.fixedUnit", { currency: currency ?? "" }) }]
      : []),
  ];
  return (
    <RecordRow label={t("profile.overtime.pay")} state="edit" invalid={Boolean(error)} fieldId="overtime:pay">
      <div className="flex gap-2">
        <DecimalInput
          aria-label={t("profile.overtime.pay")}
          aria-invalid={Boolean(error) || undefined}
          value={draft.payValue}
          onValueChange={(payValue) => onChange({ payValue })}
          className="w-24 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <SearchableSelect
            aria-label={t("profile.overtime.payKind")}
            options={kinds}
            value={draft.payKind}
            onChange={(v) => v && onChange({ payKind: v as OvertimePayKind })}
            placeholder={t("profile.fields.selectPlaceholder")}
            clearable={false}
          />
        </div>
      </div>
      <FieldError>{error}</FieldError>
    </RecordRow>
  );
};

const TimeOffRows: React.FC<{
  draft: OvertimeDraft;
  errors: Partial<Record<OvertimeField, string>>;
  onChange: (patch: Partial<OvertimeDraft>) => void;
}> = ({ draft, errors, onChange }) => {
  const t = useTranslations("organization");
  const leaveTypes = useLeaveTypes();
  const options = (leaveTypes.data ?? [])
    .filter((type) => type.status === LeaveTypeStatus.Active || type.id === draft.leaveTypeId)
    .map((type) => ({ value: type.id, label: type.name }));
  return (
    <>
      <RecordRow label={t("profile.overtime.timeOffGiven")} state="edit" invalid={Boolean(errors.timeOffRatio)} fieldId="overtime:ratio">
        <div className="flex items-center gap-3">
          <DecimalInput
            aria-label={t("profile.overtime.timeOffGiven")}
            aria-invalid={Boolean(errors.timeOffRatio) || undefined}
            value={draft.timeOffRatio}
            onValueChange={(timeOffRatio) => onChange({ timeOffRatio })}
            className="w-24 shrink-0"
          />
          <span className="text-secondary">{t("profile.overtime.hoursUnit")}</span>
        </div>
        <FieldError>{errors.timeOffRatio}</FieldError>
      </RecordRow>
      <RecordRow label={t("profile.overtime.addedTo")} state="edit" invalid={Boolean(errors.leaveTypeId)} fieldId="overtime:leaveType">
        <SearchableSelect
          aria-label={t("profile.overtime.addedTo")}
          options={options}
          value={draft.leaveTypeId}
          onChange={(v) => v && onChange({ leaveTypeId: v })}
          placeholder={t("profile.fields.selectPlaceholder")}
          disabled={leaveTypes.isLoading}
          clearable={false}
        />
        <FieldError>{errors.leaveTypeId}</FieldError>
      </RecordRow>
    </>
  );
};
