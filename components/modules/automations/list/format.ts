"use client";

import { useTranslations } from "next-intl";
import { formatShortDate, useDateStyle, useDisplayLanguage, useDisplayLocale, useTimeFormatter, parseMoment, daysBetween, isoToday, momentDay } from "@/lib/date";

/**
 * "today, 09:00" · "yesterday, 16:20" · "4 Nov" · "4 Nov 2025": for a card's footer (lowercase, inside a sentence) and
 * Activity's When column (capitalised, standing alone). The time is in the company's format — 12-hour in the US,
 * 24-hour elsewhere. `withZone` adds the zone: "today, 09:00 CET".
 */
export const useWhen = () => {
  const t = useTranslations("automationsList");
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const formatTime = useTimeFormatter();
  return (
    value: string | null | undefined,
    standalone = false,
    now: Date = new Date(),
    withZone = false,
  ): string => {
    if (!value) return "";
    const hasTime = !/^\d{4}-\d{2}-\d{2}$/.test(value.trim());
    const date = parseMoment(value);
    if (Number.isNaN(date.getTime())) return "";
    const days = daysBetween(momentDay(value), isoToday(now));
    if (hasTime && (days === 0 || days === 1)) {
      const time = formatTime(date, { withZone });
      if (days === 0) return standalone ? t("when.Today", { time }) : t("when.today", { time });
      return standalone ? t("when.Yesterday", { time }) : t("when.yesterday", { time });
    }
    return formatShortDate(value, { language, today: now, dateStyle });
  };
};

/** A count as people write it — "1,284". */
export const useCount = () => {
  const locale = useDisplayLocale();
  return (value: number) => new Intl.NumberFormat(locale).format(value);
};
