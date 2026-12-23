"use client";

import { useTranslations } from "next-intl";
import { TimeOffPolicyPeriod, TimeOffPolicyRenewalType } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffAccrualFrequency, TimeOffAccrualTiming } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import { useDisplayLocale } from "@/lib/date";
import { comesBitByBit, type PolicyWizardValues } from "./policyWizardTypes";

const STEPS_A_YEAR: Partial<Record<TimeOffAccrualFrequency, number>> = {
  [TimeOffAccrualFrequency.Weekly]: 52,
  [TimeOffAccrualFrequency.Monthly]: 12,
  [TimeOffAccrualFrequency.Quarterly]: 4,
  [TimeOffAccrualFrequency.HalfYearly]: 2,
  [TimeOffAccrualFrequency.Annually]: 1,
};
const PERIODS_A_YEAR: Record<TimeOffPolicyPeriod, number> = {
  [TimeOffPolicyPeriod.Year]: 1,
  [TimeOffPolicyPeriod.HalfYear]: 2,
  [TimeOffPolicyPeriod.Quarter]: 4,
  [TimeOffPolicyPeriod.Month]: 12,
};

/** One person's days said out loud, so that the settings above can be checked at a glance. */
export function useDaysExample(values: PolicyWizardValues): string | undefined {
  const t = useTranslations("timeOff.policyWizard.days.example");
  const locale = useDisplayLocale();
  const amount = Number(values.yearlyQuota);
  if (!amount || values.unlimitedQuota) return undefined;
  const { unit, period } = values;
  const day = (month: number, date: number) =>
    new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(new Date(2024, month - 1, date));

  if (values.renewalType === TimeOffPolicyRenewalType.Manual) return t("once", { amount, unit });
  const onDate = values.renewalType === TimeOffPolicyRenewalType.YearlyFixedDate;
  if (comesBitByBit(values)) {
    // An amount of its own each time is a setting this window does not have.
    if (values.accrualAmount !== "") return undefined;
    const each = Math.round((amount * PERIODS_A_YEAR[period] * 100) / (STEPS_A_YEAR[values.accrualFrequency] ?? 12)) / 100;
    const monthly = values.accrualFrequency === TimeOffAccrualFrequency.Monthly;
    return monthly && !onDate && values.accrualTiming === TimeOffAccrualTiming.StartOfPeriod
      ? t("monthlyFromStart", { amount: each, unit, date: day(3, 12), day: 12 })
      : t("bitByBit", { amount: each, unit, step: values.accrualFrequency });
  }
  if (period !== TimeOffPolicyPeriod.Year) return t("period", { amount, unit, period });
  return onDate
    ? t("yearOnDate", { amount, unit, date: day(Number(values.renewalFixedMonth) || 1, Number(values.renewalFixedDay) || 1) })
    : t("yearFromStart", { amount, unit, date: day(3, 12) });
}
