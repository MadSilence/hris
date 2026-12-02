"use client";

import { Fragment, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogDescription } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { useDateFormatter } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { PayPeriodDTO } from "@/models/salary";
import { useMoney } from "../hideAmounts";
import { formatHours } from "../lib/money";
import { usePayLines } from "../lib/usePayLines";
import { SalaryDialogHeader } from "../components/SalaryDialogHeader";
import { YearPills } from "../components/YearPills";
import { PinnedTotal } from "../components/PinnedTotal";
import { BreakdownLink, RowBreakdown, toneClass, toneOf } from "../components/RowBreakdown";
import { usePayPeriods } from "../hooks/useSalaryQueries";

/**
 * Pay period · To be paid · Salary · Taken off · Added · ⌄, as measured (PP05): 150 · 140 · 130 · 120 · 120. A person
 * paid by the hour has the wider Salary, 190, so hours × rate never runs into To be paid (PP06): 130 · 120 · 190 · 110 ·
 * 110. A single grid squeezed Pay period to 120 and cut "Total 2026 · EUR" to "Total 2026 ·…" (the walk of 2026-12-02).
 */
export const PAY_PERIODS_GRID = "150px 140px 130px 120px 120px minmax(44px,1fr)";
export const PAY_PERIODS_GRID_HOURLY = "130px 120px 190px 110px 110px minmax(44px,1fr)";

/**
 * Where the salary's currency changed between two periods, newest first: the line goes before the older period, and
 * says that period's currency (PP05). A period's currency is its salary's — the row with the largest salary — so an
 * extra paid in another currency, a row of its own, marks nothing (the walk of 2026-12-02: a GBP lunch card beside a
 * EUR salary put "Paid in … until" between every two rows).
 */
export const currencyBreaks = (items: Pick<PayPeriodDTO, "currency" | "periodStart" | "salary">[]): (string | null)[] => {
  const main = new Map<string, Pick<PayPeriodDTO, "currency" | "salary">>();
  for (const p of items) {
    const known = main.get(p.periodStart);
    if (!known || p.salary > known.salary) main.set(p.periodStart, p);
  }
  return items.map((p, i) => {
    const prev = items[i - 1];
    if (!prev || prev.periodStart === p.periodStart) return null;
    const was = main.get(prev.periodStart)!.currency;
    const is = main.get(p.periodStart)!.currency;
    return was === is ? null : is;
  });
};

/**
 * Pay periods (PP01–PP11, PP13): what a person was paid in each past pay period. A centred window, 780; year pills
 * (only years with periods); Pay period · To be paid (600) · Salary · Taken off (red) · Added (green), newest first,
 * ⌄ on the hovered row opens what it is made of; **Total {year}** pinned grey under the rows — one line per currency,
 * never converted, with a quiet "Paid in EUR until 30 Sep" where the currency changed. From the tab, the person's own
 * profile, and the Salary page with the person's name in the title.
 */
export function PayPeriodsDialog({
  open,
  onOpenChange,
  userId,
  firstName,
  fullName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  firstName: string;
  /** Given on the Salary page: the title becomes "{Full name} · Pay periods" (PP13). */
  fullName?: string;
}) {
  const t = useTranslations("salary");
  const formatDate = useDateFormatter();
  const { money } = useMoney();
  const { lineWords, periodLabel } = usePayLines();
  const [year, setYear] = useState<number | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const { data, isLoading, error, refetch } = usePayPeriods(userId, year, open);
  const title = fullName ? t("payPeriods.titleFor", { name: fullName }) : t("payPeriods.title");
  const shownYear = year ?? data?.years[0] ?? null;
  const items = data?.items ?? [];
  const breaks = currencyBreaks(items);
  const grid = items.some((p) => p.basis === "HOUR") ? PAY_PERIODS_GRID_HOURLY : PAY_PERIODS_GRID;
  const several = (data?.totals.length ?? 0) > 1;

  const titles = (
    <div role="row" className="grid h-10 items-center border-b border-divider text-label font-normal text-tertiary" style={{ gridTemplateColumns: grid }}>
      <span role="columnheader" className="px-3">{t("payPeriods.period")}</span>
      <span role="columnheader" className="px-3 text-right">{t("payPeriods.toBePaid")}</span>
      <span role="columnheader" className="px-3 text-right">{t("payPeriods.salary")}</span>
      <span role="columnheader" className="px-3 text-right">{t("payPeriods.takenOff")}</span>
      <span role="columnheader" className="px-3 text-right">{t("payPeriods.added")}</span>
      <span />
    </div>
  );

  const body = (() => {
    if (error) {
      return (
        <ErrorState
          compact
          error={error}
          title={t("payPeriods.error")}
          message={t("payPeriods.errorDescription")}
          onRetry={() => void refetch()}
        />
      );
    }
    if (isLoading || !data) {
      return (
        <div role="table" className="flex flex-col">
          {titles}
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="grid h-11 items-center border-b border-divider" style={{ gridTemplateColumns: grid }}>
              {Array.from({ length: 5 }).map((__, j) => (
                <span key={j} className={cn("px-3", j > 0 && "flex justify-end")}>
                  <Skeleton className="h-3.5 w-16" />
                </span>
              ))}
            </div>
          ))}
        </div>
      );
    }
    if (items.length === 0) {
      return (
        <EmptyState
          compact
          scene="payroll"
          title={t("payPeriods.empty")}
          description={
            data.firstPeriodEnd
              ? t("payPeriods.emptyDescription", { name: firstName, date: formatDate(data.firstPeriodEnd) })
              : t("payPeriods.emptyNoDate", { name: firstName })
          }
        />
      );
    }
    return (
      <div role="table" aria-label={title} className="flex min-h-0 flex-col gap-2">
        {titles}
        <ScrollFade className="flex max-h-[min(484px,calc(100vh-24rem))] flex-col">
          {items.map((p, i) => {
            const key = `${p.periodStart}-${p.currency}`;
            const isOpen = opened === key;
            const label = periodLabel(p);
            const m = (amount: number, signed = false) => money({ amount, currency: p.currency }, { signed });
            return (
              <Fragment key={key}>
                {breaks[i] ? (
                  <p className="px-3 pt-3 pb-1 text-label font-normal text-tertiary">
                    {t("payPeriods.paidIn", { currency: breaks[i] ?? p.currency, date: formatDate(p.periodEnd, { hideYear: true }) })}
                  </p>
                ) : null}
                <div className={cn("group/row rounded-popover", isOpen && "bg-subtle")}>
                  <div
                    role="row"
                    className={cn("grid h-11 items-center text-body", !isOpen && "border-b border-divider")}
                    style={{ gridTemplateColumns: grid }}
                  >
                    <span role="cell" className="px-3 text-primary">{label}</span>
                    <span role="cell" className="px-3 text-right font-semibold text-primary tabular-nums">{m(p.toBePaid)}</span>
                    <span role="cell" className="truncate px-3 text-right text-secondary tabular-nums">
                      {p.basis === "HOUR" && p.hourlyRate
                        ? t("line.hoursHTimesRate", { hours: formatHours(p.loggedMinutes ?? 0), rate: money(p.hourlyRate, { cents: true }) })
                        : m(p.salary)}
                    </span>
                    <AmountCell amount={-Math.abs(p.takenOff)} text={p.takenOff === 0 ? null : m(-Math.abs(p.takenOff), true)} />
                    <AmountCell amount={p.added} text={p.added === 0 ? null : m(p.added, true)} />
                    <span role="cell" className="flex justify-center">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-label={t("payPeriods.open", { period: label })}
                        onClick={() => setOpened(isOpen ? null : key)}
                        className={cn(
                          "flex size-7 items-center justify-center rounded-control border border-field bg-card text-secondary outline-none focus-visible:shadow-focus",
                          isOpen ? "opacity-100" : "opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 touch:opacity-100",
                        )}
                      >
                        <Icon icon={ArrowDown01Icon} size="sm" className={cn("transition-transform", isOpen && "rotate-180")} />
                      </button>
                    </span>
                  </div>
                  {isOpen ? (
                    <RowBreakdown
                      className="ml-3 pb-3"
                      lines={p.lines.map((line) => lineWords(line, p, "table"))}
                      totalLabel={t("period.toBePaid")}
                      total={m(p.toBePaid)}
                      links={
                        p.tracksAttendance ? (
                          <BreakdownLink href={`/organization/people/${userId}/attendance?month=${p.periodStart.slice(0, 7)}`}>{t("payPeriods.openAttendance")}</BreakdownLink>
                        ) : null
                      }
                    />
                  ) : null}
                </div>
              </Fragment>
            );
          })}
        </ScrollFade>
        <PinnedTotal
          className="-mx-2 px-2"
          gridTemplate={grid}
          rows={data.totals.map((total) => ({
            key: total.currency,
            label: several
              ? t("payPeriods.totalCurrency", { year: shownYear ?? "", currency: total.currency })
              : t("payPeriods.total", { year: shownYear ?? "" }),
            cells: [
              <span key="p" className="block text-right font-semibold text-primary tabular-nums">{money({ amount: total.toBePaid, currency: total.currency })}</span>,
              <span key="s" className="block text-right text-secondary tabular-nums">{money({ amount: total.salary, currency: total.currency })}</span>,
              <AmountText key="t" amount={-Math.abs(total.takenOff)} text={total.takenOff === 0 ? null : money({ amount: -Math.abs(total.takenOff), currency: total.currency }, { signed: true })} />,
              <AmountText key="a" amount={total.added} text={total.added === 0 ? null : money({ amount: total.added, currency: total.currency }, { signed: true })} />,
              <span key="x" />,
            ],
          }))}
        />
      </div>
    );
  })();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent frame="simple" className="flex flex-col gap-5 sm:max-w-[780px]">
        <SalaryDialogHeader title={title} />
        <DialogDescription className="sr-only">{title}</DialogDescription>
        {data && data.years.length > 0 ? (
          <YearPills years={data.years} value={shownYear} onChange={(y) => setYear(y)} label={t("payPeriods.years")} />
        ) : null}
        {body}
      </DialogContent>
    </Dialog>
  );
}

/** A signed amount in its colour, or "—" when there is none (SL02: an empty Taken off is a dash, not "€0"). */
export function AmountText({ amount, text, className }: { amount: number; text: string | null; className?: string }) {
  const t = useTranslations("salary");
  return text === null ? (
    <span className={cn("block text-right text-tertiary", className)}>{t("none")}</span>
  ) : (
    <span className={cn("block text-right tabular-nums", toneClass(toneOf(amount)), className)}>{text}</span>
  );
}

const AmountCell = ({ amount, text }: { amount: number; text: string | null }) => (
  <span role="cell" className="px-3">
    <AmountText amount={amount} text={text} />
  </span>
);
