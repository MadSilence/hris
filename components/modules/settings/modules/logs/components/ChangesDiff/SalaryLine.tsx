"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { formatMoney, formatPercent } from "@/components/modules/salary/lib/money";
import { isoToDate, useDisplayLocale, useShortDates } from "@/lib/date";
import type { ActivityLogEntry } from "@/models/activityLog";

const BASES = ["MONTH", "YEAR", "HOUR"] as const;
type Pay = { amount: number; currency: string; basis: (typeof BASES)[number] };

const REASONS = [
  "ANNUAL_REVIEW", "PROMOTION", "NEW_ROLE", "MARKET_ADJUSTMENT", "CHANGE_OF_HOURS", "CORRECTION", "OTHER",
] as const;

const payOf = (value: unknown): Pay | null => {
  const { amount, currency, basis } = (value ?? {}) as Record<string, unknown>;
  const known = BASES.find((one) => one === basis);
  const sum = typeof amount === "string" || typeof amount === "number" ? Number(amount) : NaN;
  return known && typeof currency === "string" && Number.isFinite(sum) ? { amount: sum, currency, basis: known } : null;
};

/** The parts of a salary change a row carries whole; null for any other row, or one whose values were removed. */
export const salaryFacts = (row: ActivityLogEntry) => {
  const metadata = row.metadata ?? {};
  const { effectiveFrom, percent, reason, previous } = metadata;
  const pay = payOf(metadata);
  if (row.module !== "SALARY" || !pay || typeof effectiveFrom !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(effectiveFrom)) return null;
  const change = Number(percent ?? NaN);
  return {
    pay,
    before: payOf(previous),
    from: effectiveFrom,
    percent: Number.isFinite(change) && change !== 0 ? change : null,
    reason: REASONS.find((one) => one === reason) ?? null,
  };
};

export const SALARY_KEYS = ["amount", "currency", "basis", "effectiveFrom", "percent", "reason", "previous", "kind"];

/** A salary change in one sentence. */
export const SalaryLine: React.FC<{ facts: NonNullable<ReturnType<typeof salaryFacts>> }> = ({ facts }) => {
  const t = useTranslations("settings.logs.detail");
  const tSalary = useTranslations("salary");
  const locale = useDisplayLocale();
  const shortDates = useShortDates();
  const { pay, before, from, percent, reason } = facts;
  const money = (one: Pay) => formatMoney(one, { locale, cents: true });
  const per = (one: Pay) => tSalary(`perAmount.${one.basis}`, { amount: money(one) });
  return (
    <p className="m-0 text-body text-primary [overflow-wrap:anywhere]">
      {t("salary", {
        changed: before ? "yes" : "no",
        before: before ? (before.basis === pay.basis ? money(before) : per(before)) : "",
        after: per(pay),
        compared: percent === null ? "no" : "yes",
        percent: percent === null ? "" : `${percent < 0 ? "−" : "+"}${formatPercent(percent, locale)}`,
        date: shortDates.date(isoToDate(from)),
        explained: reason ? "yes" : "no",
        reason: reason ? tSalary(`change.reason.${reason}`) : "",
      })}
    </p>
  );
};
