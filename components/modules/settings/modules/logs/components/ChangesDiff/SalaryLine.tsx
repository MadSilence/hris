"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { formatMoney, formatPercent } from "@/components/modules/salary/lib/money";
import { isoToDate, useDisplayLocale, useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { ActivityLogEntry } from "@/models/activityLog";
import { DiffBox, DiffRow, OldAndNew } from "./DiffRows";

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

/** A salary change, a row a part. */
export const SalaryLine: React.FC<{ facts: NonNullable<ReturnType<typeof salaryFacts>> }> = ({ facts }) => {
  const t = useTranslations("settings.logs.detail");
  const tSalary = useTranslations("salary");
  const locale = useDisplayLocale();
  const shortDates = useShortDates();
  const { pay, before, from, percent, reason } = facts;
  const money = (one: Pay) => formatMoney(one, { locale, cents: true });
  // The row's label says what the amount is paid for, so only an amount paid for something else says it itself.
  const was = before && (before.basis === pay.basis ? money(before) : tSalary(`perAmount.${before.basis}`, { amount: money(before) }));
  return (
    <DiffBox>
      <DiffRow label={t("pay", { basis: pay.basis })}>
        <OldAndNew before={was} after={money(pay)} />
        {percent === null ? null : (
          <span className={cn("ml-2.5", percent > 0 ? "text-status-approved-text" : "text-secondary")}>
            {`${percent < 0 ? "−" : "+"}${formatPercent(percent, locale)}`}
          </span>
        )}
      </DiffRow>
      <DiffRow label={t("appliesFrom")}>{shortDates.date(isoToDate(from))}</DiffRow>
      {reason ? <DiffRow label={t("reason")}>{tSalary(`change.reason.${reason}`)}</DiffRow> : null}
    </DiffBox>
  );
};
