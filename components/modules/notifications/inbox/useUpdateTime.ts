"use client";

import { useTranslations } from "next-intl";
import { momentDay, useDisplayLocale, useShortDates } from "@/lib/date";
import type { InboxDayKey } from "@/models/notifications";

/** When, in as few letters as its day needs: "20 min", "2h", "1d", "Mon", "14 Dec". */
export const useUpdateTime = () => {
  const t = useTranslations("notifications");
  const locale = useDisplayLocale();
  const dates = useShortDates();
  return (iso: string, day: InboxDayKey): string => {
    if (day === "TODAY") {
      const minutes = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));
      if (minutes < 1) return t("inbox.time.now");
      return minutes < 60 ? t("inbox.time.minutes", { count: minutes }) : t("inbox.time.hours", { count: Math.floor(minutes / 60) });
    }
    if (day === "YESTERDAY") return t("inbox.time.yesterday");
    if (day === "WEEK") {
      return new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(new Date(`${momentDay(iso)}T12:00:00Z`));
    }
    return dates.date(momentDay(iso));
  };
};
