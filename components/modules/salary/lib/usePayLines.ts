"use client";

import { formatMinutes } from "@/models/attendance";
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import type { PayLineDTO, PayPeriodDTO } from "@/models/salary";
import { formatShortDate, isMonthFirst, formatShortRange, useDateStyle, useDisplayLanguage, isoToDate } from "@/lib/date";
import { useMoney } from "../hideAmounts";
import type { BreakdownLine } from "../components/RowBreakdown";
import { toneOf } from "../components/RowBreakdown";


/** Hours as the boards write them in a line: "4" for whole hours ("4 h overtime"), "3:15" otherwise. */
export const shortHours = (minutes: number): string => (minutes % 60 === 0 ? String(minutes / 60) : formatMinutes(minutes));

/** A back-dated change puts several corrections, dateless, into one period: what each corrects tells them apart. */
export const payLineKey = (line: PayLineDTO): string =>
  [line.kind, line.from ?? "", line.label ?? "", line.dates.join(), line.correctsPeriodStart ?? "", line.correctsKind ?? ""].join("-");

/**
 * A pay period's lines in words (the backend sends codes and numbers, the screen writes them).
 * `card` is the tab's Current pay period ("Monthly salary", "2 days missing · Thu 12, Fri 13 Nov"); `table`
 * is a row opened on the Salary page or in Pay periods ("Salary · November", "Missing days · Thu 12, Fri 13 Nov · 2 days ×
 * €258.10").
 */
export const usePayLines = () => {
  const t = useTranslations("salary");
  const { money } = useMoney();
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();

  const day = useCallback(
    (iso: string, weekday = false) => formatShortDate(iso, { language, dateStyle, weekday, hideYear: true }),
    [language, dateStyle],
  );
  const span = useCallback(
    (from: string | null, to: string | null) => (from ? formatShortRange(from, to, { language, dateStyle, hideYear: true }) : ""),
    [language, dateStyle],
  );
  const monthOf = useCallback(
    (iso: string) => new Intl.DateTimeFormat(language, { month: "long" }).format(isoToDate(iso)),
    [language],
  );
  /**
   * "Thu 12, Fri 13 Nov": each day with its weekday, a month once after the last of its days ("Mon 30 Nov, Tue 1 Dec"). A US company's order writes each
   * date whole ("Thu, Nov 12 · Fri, Nov 13"), since the month leads there.
   */
  const days = useCallback(
    (dates: string[]) => {
      if (dates.length === 0) return "";
      if (isMonthFirst(dateStyle, language)) return dates.map((d) => day(d, true)).join(" · ");
      const wd = new Intl.DateTimeFormat(language, { weekday: "short" });
      const mon = new Intl.DateTimeFormat(language, { month: "short" });
      return dates
        .map((d, i) => {
          const text = `${wd.format(isoToDate(d)).replace(/\.$/, "")} ${isoToDate(d).getDate()}`;
          const monthGoesOn = dates[i + 1]?.slice(0, 7) === d.slice(0, 7);
          return monthGoesOn ? text : `${text} ${mon.format(isoToDate(d)).replace(/\.$/, "")}`;
        })
        .join(", ");
    },
    [day, dateStyle, language],
  );

  const lineWords = useCallback(
    (line: PayLineDTO, period: PayPeriodDTO, variant: "card" | "table"): BreakdownLine => {
      const currency = period.currency;
      const rate = line.rate === null ? "" : money({ amount: line.rate, currency }, { cents: true });
      // An opened row's lines must add up to its To be paid, so they keep their cents; the card shows whole amounts.
      const amount = money(
        { amount: line.amount, currency },
        { signed: line.kind !== "SALARY" && line.kind !== "HOURS", cents: variant === "table" },
      );
      const base = { amount, tone: line.kind === "SALARY" || line.kind === "HOURS" ? ("neutral" as const) : toneOf(line.amount) };
      const minutes = line.minutes ?? 0;
      const key = payLineKey(line);
      // No rate when the days were priced differently: a sum beside one of them would not add up.
      const daysOf = (dates: string, count: number) =>
        line.rate === null ? t("line.daysOf", { dates, count }) : t("line.daysTimesRate", { dates, count, rate });
      switch (line.kind) {
        case "SALARY":
          return { key, ...base, what: variant === "card" ? t("line.monthlySalary") : t("line.salary"), detail: variant === "card" ? null : monthOf(period.periodStart) };
        case "HOURS":
          return {
            key,
            ...base,
            what: variant === "card" ? t("line.loggedHours") : t("line.hours"),
            // No rate when it changed inside the period: "152:00 h × €30" beside €4,400 would be a wrong sum.
            detail:
              line.rate === null
                ? formatMinutes(minutes)
                : t(variant === "card" ? "line.hoursTimesRate" : "line.hoursHTimesRate", { hours: formatMinutes(minutes), rate }),
          };
        case "NOT_EMPLOYED":
          return { key, ...base, what: t("line.notEmployed"), detail: daysOf(span(line.from, line.to), line.days ?? 0) };
        case "MISSING_DAYS":
          return variant === "card"
            ? { key, ...base, what: t("line.missingDays", { count: line.days ?? line.dates.length }), detail: days(line.dates) }
            : {
                key,
                ...base,
                what: t("line.missingDaysTitle"),
                detail: daysOf(days(line.dates), line.days ?? line.dates.length),
              };
        case "UNPAID_LEAVE":
          return {
            key,
            ...base,
            what: t("line.unpaidLeave"),
            detail: variant === "card" ? days(line.dates) : daysOf(span(line.from, line.to), line.days ?? 0),
          };
        case "OVERTIME":
          return {
            key,
            ...base,
            what: variant === "card" ? t("line.overtimeHours", { hours: shortHours(minutes) }) : t("line.overtime"),
            // No rate when the terms or the salary changed inside the period, as for logged hours.
            detail: line.rate === null ? formatMinutes(minutes) : t("line.hoursHTimesRate", { hours: shortHours(minutes), rate }),
          };
        case "DAY_OFF_WORK":
          return { key, ...base, what: t("line.weekendWork"), detail: t("line.dayAndHours", { date: line.from ? day(line.from, true) : "", hours: shortHours(minutes) }) };
        case "EXTRA":
          return variant === "card"
            ? { key, ...base, what: line.label ?? "", detail: line.detail }
            : { key, ...base, what: line.extraKind === "BONUS" ? t("line.bonus") : t("line.allowance"), detail: [line.label, line.detail].filter(Boolean).join(" · ") };
        case "CORRECTION":
          return {
            key,
            ...base,
            what: t("line.correction"),
            detail: line.correctsPeriodStart
              ? t("line.correctionOf", {
                  month: capitalise(monthOf(line.correctsPeriodStart)),
                  kind: line.correctsKind ? t(`line.kind.${line.correctsKind}`) : "",
                })
              : null,
          };
        default:
          return { key, ...base, what: "", detail: null };
      }
    },
    [t, money, monthOf, span, days, day],
  );

  /** "1–30 Nov", the period as a heading or a row's name. */
  // A period stands alone in a stepper or a list of periods, so one of another year names it; its lines do not.
  const periodLabel = useCallback(
    (p: { periodStart: string; periodEnd: string }) =>
      formatShortRange(p.periodStart, p.periodEnd, { language, dateStyle }),
    [language, dateStyle],
  );

  return { lineWords, periodLabel, monthOf };
};

const capitalise = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
