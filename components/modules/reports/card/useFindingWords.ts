"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useMonthName, useShortDates } from "@/lib/date";
import { useNumberFormat } from "../charts";
import type { ReportFinding } from "./finding";

/** A finding in the reader's language; null stays null, so the caller keeps what it says without one. */
export const useFindingWords = () => {
  const t = useTranslations("reports.finding");
  const format = useNumberFormat();
  const monthName = useMonthName();
  const dates = useShortDates();
  return useCallback(
    (finding: ReportFinding | null): string | null => {
      if (!finding) return null;
      switch (finding.kind) {
        case "LEADER":
          return t(`leader.${finding.subject}`, { group: finding.group, share: format.wholePercent(finding.share) });
        case "HEADCOUNT":
          return t(finding.up ? "year.headcountUp" : "year.headcountDown", { change: format.wholePercent(finding.change) });
        case "HIRES":
          return t(finding.up ? "year.hiresMore" : "year.hiresFewer", { count: finding.count, change: finding.change });
        case "RATE":
          return t(`year.${finding.subject}${finding.up ? "Up" : "Down"}`, {
            now: format.value(finding.now, "percent"),
            before: format.value(finding.before, "percent"),
          });
        case "PEAK":
          return t(`peak.${finding.subject}`, { month: monthName(finding.month) });
        case "PEAK_WEEK":
          return t("peak.away", { count: finding.count, date: dates.date(finding.week) });
      }
    },
    [t, format, monthName, dates],
  );
};
