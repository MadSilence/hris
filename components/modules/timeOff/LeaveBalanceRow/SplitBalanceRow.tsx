"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { balanceUnit, type LeaveUnit } from "@/components/modules/timeOff/lib/leaveWords";
import { LeaveBalanceRow } from "./LeaveBalanceRow";

/** One period's share of a request, and what that period has left after it. */
export type SplitPart = { periodStart: string; periodEnd: string | null; amount: number; after: number; short: boolean };

/** A period that is a calendar year is named by its year; any other is named by its dates. */
const yearOf = (p: Pick<SplitPart, "periodStart" | "periodEnd">): string | null => {
  const year = p.periodStart.slice(0, 4);
  return p.periodStart === `${year}-01-01` && p.periodEnd === `${year}-12-31` ? year : null;
};

const signed = (n: number, format: (value: number) => string) => (n < 0 ? `−${format(-n)}` : format(n));

/**
 * A request is one row whatever periods it runs over: the whole change on the left, how much of it each later period
 * gives under it, and on the right what the starting period keeps, named — people want the balance they end up with, not
 * several ledgers. A later period's own figure is never shown; when it is the short one, `broken` says so.
 */
export const SplitBalanceRow: React.FC<{
  change: React.ReactNode;
  current: SplitPart;
  later: SplitPart[];
  unit: LeaveUnit;
  noLimit?: string;
  broken?: string[];
  className?: string;
}> = ({ change, current, later, unit, noLimit, broken, className }) => {
  const t = useTranslations("leave");
  const { format: formatDayAmount } = useDayAmount();
  const shortDates = useShortDates();
  const bUnit = balanceUnit(unit);
  const currentYear = yearOf(current);
  const noteOf = (part: SplitPart) => {
    const year = yearOf(part);
    const share = { count: part.amount, amount: formatDayAmount(part.amount) };
    return year
      ? t("request.split.fromYear", { ...share, year })
      : t("request.split.fromDate", { ...share, date: shortDates.date(part.periodStart) });
  };
  return (
    <LeaveBalanceRow
      className={className}
      change={change}
      note={later.length > 0
        ? later.map((part) => <span key={part.periodStart} className="block">{noteOf(part)}</span>)
        : undefined}
      noLimit={noLimit}
      short={current.short}
      broken={broken}
      value={signed(current.after, formatDayAmount)}
      unit={
        current.after < 0
          ? t("unitWord", { unit: bUnit, count: Math.abs(current.after) })
          : currentYear
            ? t("request.split.leftIn", { unit: bUnit, count: current.after, year: currentYear })
            : t("request.split.leftUntil", {
                unit: bUnit,
                count: current.after,
                date: shortDates.date(current.periodEnd ?? current.periodStart),
              })
      }
    />
  );
};
