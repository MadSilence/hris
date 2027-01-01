"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { TruncatedText } from "@/components/ui/DataTable";
import { addDays } from "@/lib/date";
import { profileTab } from "@/models/user/profileTab";
import { cn } from "@/lib/cn";
import { useSalaryDate } from "../lib/useSalaryDate";
import type { PayPeriodDTO, SalaryHistoryPointDTO } from "@/models/salary";
import { useMoney } from "../hideAmounts";
import { usePayLines } from "../lib/usePayLines";
import { toneClass } from "../components/RowBreakdown";
import { spansMoreThanThreeYears, StepChart, type StepPoint, type StepRange } from "../components/StepChart";

/** A card of the tab: the title, a link on the right, the content. */
export function SalaryCard({
  title,
  aside,
  link,
  children,
  className,
}: {
  title: ReactNode;
  aside?: ReactNode;
  link?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-card border border-divider bg-card p-5 shadow-card", className)}>
      <header className="flex h-5.5 items-center gap-2 max-sm:h-auto max-sm:flex-wrap">
        <h3 className="text-card-title text-primary">{title}</h3>
        {aside}
        <span className="flex-1" />
        {link}
      </header>
      {children}
    </section>
  );
}

/** "Attendance ›", "All changes ›" — a link in the accent. */
export function CardLink({ href, onClick, children }: { href?: string; onClick?: () => void; children: ReactNode }) {
  const className = "inline-flex items-center gap-0.5 text-label font-medium text-accent-text outline-none hover:underline focus-visible:underline";
  const body = (
    <>
      {children}
      <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5" />
    </>
  );
  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  );
}

/** "All pay periods" — a small quiet button under its card (as "Assign policy" under Time off balances). */
export function AllPayPeriodsButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations("salary");
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 self-start rounded-control px-3 text-label font-medium text-accent-text outline-none hover:bg-accent-subtle focus-visible:shadow-focus"
    >
      <Icon icon={Calendar03Icon} size="sm" />
      {t("period.allPayPeriods")}
    </button>
  );
}

/**
 * Current pay period: the dates, every line this salary pays with in a grey box — six visible, then
 * it scrolls inside with the fade — and **To be paid** in the accent, always in view.
 */
export function CurrentPeriodCard({ period, userId }: { period: PayPeriodDTO; userId: string }) {
  const t = useTranslations("salary");
  const { money } = useMoney();
  const { lineWords, periodLabel } = usePayLines();
  const lines = period.lines.map((line) => lineWords(line, period, "card"));
  return (
    <SalaryCard
      title={t("period.current")}
      aside={<span className="text-label font-normal text-tertiary">{periodLabel(period)}</span>}
      link={period.tracksAttendance ? <CardLink href={`${profileTab(userId, "attendance")}?day=${period.periodStart}`}>{t("period.attendance")}</CardLink> : null}
    >
      <div className="flex flex-col gap-3">
        <ScrollFade className="max-h-66 rounded-task-column bg-subtle px-4 py-1.5">
          {lines.map((line, i) => (
            <div key={line.key} className={cn("flex h-11 items-center gap-3", i > 0 && "border-t border-divider")}>
              <span className="flex min-w-0 flex-1 items-baseline gap-2 text-body text-primary">
                <TruncatedText text={line.what} className="shrink-0" />
                {line.detail ? <TruncatedText text={line.detail} className="text-label font-normal text-tertiary" /> : null}
              </span>
              <b className={cn("shrink-0 text-card-title font-medium tabular-nums", toneClass(line.tone))}>{line.amount}</b>
            </div>
          ))}
        </ScrollFade>
        <div className="flex h-14 items-center rounded-task-column bg-accent-subtle px-4">
          <span className="flex-1 text-body font-semibold text-accent-text">{t("period.toBePaid")}</span>
          <b className="font-heading text-section-title text-primary tabular-nums">{money({ amount: period.toBePaid, currency: period.currency })}</b>
        </div>
      </div>
    </SalaryCard>
  );
}

/** Where the last stretch in one currency and basis begins: the chart draws it, the line under it names what was before. */
const runStart = (done: SalaryHistoryPointDTO[]): number => {
  const last = done[done.length - 1];
  let from = done.length - 1;
  while (from > 0 && done[from - 1].currency === last.currency && done[from - 1].basis === last.basis) from--;
  return from;
};

/** The chart's points: the salary in its current currency and basis — the axis is one currency's (never converted). */
export const chartPoints = (history: SalaryHistoryPointDTO[]): StepPoint[] => {
  const done = history.filter((p) => !p.scheduled);
  const ahead = history.filter((p) => p.scheduled);
  const last = done[done.length - 1];
  // Every change ahead is its own dashed step, while they stay in the run's currency and basis: the axis is one's.
  const sameRun = (run: SalaryHistoryPointDTO) => {
    const end = ahead.findIndex((p) => p.currency !== run.currency || p.basis !== run.basis);
    return end < 0 ? ahead : ahead.slice(0, end);
  };
  if (!last) {
    // A first salary dated ahead: the chart is its dashed steps alone.
    return ahead.length === 0
      ? []
      : sameRun(ahead[0]).map((p, i) => ({
          date: p.effectiveFrom,
          amount: p.amount,
          currency: p.currency,
          percent: i === 0 ? null : p.percent,
          scheduled: true,
        }));
  }
  const from = runStart(done);
  return [...done.slice(from), ...sameRun(last)].map((p, i) => ({
    date: p.effectiveFrom,
    amount: p.amount,
    currency: p.currency,
    percent: i === 0 && from > 0 ? null : p.percent,
    scheduled: p.scheduled,
  }));
};

/**
 * The currency the person was paid in before the chart's run, and its last day ("Paid in EUR until 31 Jul 2026").
 * Null when the run is the whole history or only the basis changed.
 */
export const earlierCurrency = (history: SalaryHistoryPointDTO[]): { currency: string; until: string } | null => {
  const done = history.filter((p) => !p.scheduled);
  const last = done[done.length - 1];
  if (!last) return null;
  const from = runStart(done);
  const before = from > 0 ? done[from - 1] : null;
  if (!before || before.currency === last.currency) return null;
  return { currency: before.currency, until: addDays(done[from].effectiveFrom, -1) };
};

/**
 * Salary history: the step chart, "3 years · All" when the history is longer, and **All changes ›** for whoever may
 * see them. Across a currency change the chart draws the current currency's run, the earlier currency named under it.
 */
export function HistoryCard({
  history,
  today,
  hourly,
  onAllChanges,
  className,
}: {
  history: SalaryHistoryPointDTO[];
  today: string;
  hourly: boolean;
  onAllChanges?: () => void;
  className?: string;
}) {
  const t = useTranslations("salary");
  const formatDate = useSalaryDate();
  const points = chartPoints(history);
  const earlier = earlierCurrency(history);
  const long = spansMoreThanThreeYears(points, today);
  const [range, setRange] = useState<StepRange>("THREE_YEARS");
  return (
    <SalaryCard
      className={className}
      title={t("history.title")}
      link={
        <span className="flex items-center gap-4">
          {long ? (
            <span role="radiogroup" aria-label={t("history.range")} className="inline-flex h-7 gap-0.5 rounded-pill bg-mist p-0.5">
              {(["THREE_YEARS", "ALL"] as StepRange[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={range === r}
                  onClick={() => setRange(r)}
                  className={cn(
                    "inline-flex items-center rounded-pill px-2.5 text-hint outline-none focus-visible:shadow-focus",
                    range === r ? "bg-card font-medium text-primary shadow-card" : "text-secondary hover:text-primary",
                  )}
                >
                  {r === "ALL" ? t("history.all") : t("history.threeYears")}
                </button>
              ))}
            </span>
          ) : null}
          {onAllChanges ? <CardLink onClick={onAllChanges}>{t("history.allChanges")}</CardLink> : null}
        </span>
      }
    >
      <StepChart points={points} today={today} range={long ? range : "THREE_YEARS"} hourly={hourly} />
      {earlier ? (
        <p className="mt-2 text-hint text-secondary">
          {t("payPeriods.paidIn", { currency: earlier.currency, date: formatDate(earlier.until) })}
        </p>
      ) : null}
    </SalaryCard>
  );
}
