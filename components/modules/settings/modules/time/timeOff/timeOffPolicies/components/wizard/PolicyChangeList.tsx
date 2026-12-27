"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Checkbox } from "@/components/desact/checkbox";
import { InlineAlert } from "@/components/desact/alert";
import { ChoiceRows } from "@/components/ui/ChoiceRows";
import { useShortDates } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { useLimitWords } from "../useLimitWords";
import { PERIODS_A_YEAR } from "./useDaysExample";
import type {
  TimeOffGrantChoice,
  TimeOffPolicyChangeImpactDTO,
  TimeOffPolicyChangeImpactItem,
  UpdateTimeOffPolicyRequest,
} from "@/api/modules/timeOff/timeOffPolicies/dto";

/** What the administrator chose for the people and requests a save touches; nothing chosen leaves them as they are. */
export type PolicyChangeChoices = {
  quotaChange: TimeOffGrantChoice;
  renewalChange: TimeOffGrantChoice;
  approveRequestIds: string[];
};

/** How much a policy gives a period; null for no limit. */
export type YearlyDays = number | null;

export const NO_CHOICES: PolicyChangeChoices = {
  quotaChange: "NEXT_PERIOD",
  renewalChange: "PRORATED",
  approveRequestIds: [],
};

const QUOTA_CHOICES = ["NEXT_PERIOD", "PRORATED", "WHOLE_PERIOD"] as const;
const RENEWAL_CHOICES = ["PRORATED", "WHOLE_PERIOD", "NEXT_PERIOD"] as const;

/** How low the edited policy lets a full year's balance go. */
const limitOf = (policy: UpdateTimeOffPolicyRequest): number => {
  if (!policy.allowNegativeBalance) return 0;
  const bounds = [
    policy.negativeBalanceCappedByQuota ? (policy.yearlyQuota ?? 0) * PERIODS_A_YEAR[policy.period] : null,
    policy.maxNegativeBalance ?? null,
  ].filter((n): n is number => n !== null);
  return bounds.length > 0 ? -Math.min(...bounds.map(Math.abs)) : 0;
};

/** The questions an edited policy leaves open: when a new number of days counts, and what waits on them. */
export const PolicyChangeList: FC<{
  impact: TimeOffPolicyChangeImpactDTO;
  edited: UpdateTimeOffPolicyRequest;
  was: YearlyDays;
  choices: PolicyChangeChoices;
  onChange: (choices: PolicyChangeChoices) => void;
}> = ({ impact, edited, was, choices, onChange }) => {
  const t = useTranslations("timeOff.policyWizard.changesList");
  const tBelow = useTranslations("timeOff.belowLimit");
  const limitWords = useLimitWords();
  const { format } = useDayAmount();
  const { completed, conversion, notShown, peopleOnPolicy, shortPeriods } = impact;
  const nowShort = impact.nowShort[choices.quotaChange] ?? 0;
  if (!conversion && peopleOnPolicy === 0 && shortPeriods === 0 && completed.length === 0 && notShown === 0 && nowShort === 0) return null;

  const now = edited.yearlyQuota ?? 0;
  const difference = Math.abs(now - (was ?? 0));
  const days = {
    change: was === null ? "FROM_NO_LIMIT" : now > was ? "MORE" : "FEWER",
    unit: edited.unit,
    period: edited.period,
    old: format(was ?? 0),
    now: format(now),
    difference: format(difference),
    count: difference,
  } as const;

  return (
    <section className="mt-5 space-y-5" aria-label={t("title")}>
      {conversion ? (
        <InlineAlert tone="pending">
          {t("conversion", { unit: edited.unit, people: conversion.people, requests: conversion.requests })}
        </InlineAlert>
      ) : null}

      {peopleOnPolicy > 0 ? (
        <ChoiceRows
          label={t("quota.question", days)}
          value={choices.quotaChange}
          onChange={(quotaChange) => onChange({ ...choices, quotaChange })}
          options={QUOTA_CHOICES.map((value) => ({
            value,
            label: t(`quota.${value}`, { period: edited.period }),
            hint: t(`quota.${value}_HINT`, days),
          }))}
        />
      ) : null}

      {nowShort > 0 ? (
        <InlineAlert tone="pending" icon={Alert02Icon}>{tBelow("note", { count: nowShort, limit: limitWords(limitOf(edited), edited.unit) })}</InlineAlert>
      ) : null}

      {shortPeriods > 0 ? (
        <ChoiceRows
          label={t("renewal.question", { count: shortPeriods })}
          value={choices.renewalChange}
          onChange={(renewalChange) => onChange({ ...choices, renewalChange })}
          options={RENEWAL_CHOICES.map((value) => ({ value, label: t(`renewal.${value}`) }))}
        />
      ) : null}

      <FinishedRequests
        items={completed}
        picked={choices.approveRequestIds}
        onPick={(approveRequestIds) => onChange({ ...choices, approveRequestIds })}
      />

      {notShown > 0 ? <p className="text-hint text-tertiary">{t("notShown", { count: notShown })}</p> : null}
    </section>
  );
};

/** Waiting requests the new approval leaves nobody to ask about: approved with the save only when ticked. */
export const FinishedRequests: FC<{
  items: TimeOffPolicyChangeImpactItem[];
  picked: string[];
  onPick: (ids: string[]) => void;
}> = ({ items, picked, onPick }) => {
  const t = useTranslations("timeOff.policyWizard.changesList");
  const { format } = useDayAmount();
  const dates = useShortDates();
  if (items.length === 0) return null;
  const chosen = items.filter((r) => picked.includes(r.requestId)).length;
  return (
    <div>
      <p className="text-body font-medium text-primary">{t("finish", { count: items.length })}</p>
      <p className="mt-0.5 text-hint text-tertiary">{t("finishHint")}</p>
      <div className="mt-2 divide-y divide-divider rounded-card border border-divider">
        {items.length > 1 ? (
          <label className="flex cursor-pointer items-center gap-3 px-4 py-2 text-body font-medium text-primary">
            <Checkbox
              checked={chosen === items.length ? true : chosen > 0 ? "indeterminate" : false}
              onCheckedChange={(v) => onPick(v === true ? items.map((r) => r.requestId) : [])}
            />
            {t("finishAll")}
          </label>
        ) : null}
        {items.map((r) => (
          <label key={r.requestId} className="flex cursor-pointer items-center gap-3 px-4 py-2">
            <Checkbox
              checked={picked.includes(r.requestId)}
              onCheckedChange={(v) => onPick(v === true ? [...picked, r.requestId] : picked.filter((id) => id !== r.requestId))}
            />
            <span className="min-w-0 text-body text-primary">
              {r.personName || t("somebody")}
              <span className="text-secondary">
                {" · "}
                {r.startDate === r.endDate
                  ? dates.date(r.startDate)
                  : t("dates", { from: dates.date(r.startDate), to: dates.date(r.endDate) })}
              </span>
            </span>
            <span className="ml-auto shrink-0 text-hint text-secondary">{t("days", { unit: r.unit, count: r.amount, amount: format(r.amount) })}</span>
          </label>
        ))}
      </div>
    </div>
  );
};
