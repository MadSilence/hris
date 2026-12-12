"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import type { ReportPeriod } from "./reportPeriod";

/**
 * A period in words: alone it starts with a capital ("Last 30 days"); after a finding or a currency it is the inline
 * form ("A third of us are engineers · today", "EUR, last 12 months").
 */
export const usePeriodWords = () => {
  const t = useTranslations("reports.period");
  const dates = useShortDates();
  return useCallback(
    (period: ReportPeriod, options?: { finding?: string | null; currency?: string | null }) => {
      const inline = Boolean(options?.finding || options?.currency);
      const words = (() => {
        switch (period.kind) {
          case "TODAY":
            return inline ? t("inline.today") : t("today");
          case "ON_DATE":
            return t("onDate", { date: dates.date(period.date, { withYear: true }) });
          case "LAST_DAYS":
            return inline ? t("inline.lastDays", { count: period.days }) : t("lastDays", { count: period.days });
          case "LAST_WEEKS":
            return inline ? t("inline.lastWeeks", { count: period.weeks }) : t("lastWeeks", { count: period.weeks });
          case "LAST_MONTHS":
            return inline ? t("inline.lastMonths", { count: period.months }) : t("lastMonths", { count: period.months });
          case "THIS_YEAR":
            return inline ? t("inline.thisYear") : t("thisYear");
          case "RANGE":
            return dates.range(period.from, period.to);
        }
      })();
      const withCurrency = options?.currency ? t("withCurrency", { currency: options.currency, period: words }) : words;
      // A description is written as a sentence; inside the line its full stop would sit before the period.
      const finding = options?.finding?.trim().replace(/\.$/, "");
      return finding ? t("withFinding", { finding, period: withCurrency }) : withCurrency;
    },
    [t, dates],
  );
};
