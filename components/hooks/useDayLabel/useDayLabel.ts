import { useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import { isoToDate, useDateFormatter, useDisplayLocale } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";

/** What a screen reader says for a day on a month grid: the full date, then what is on it. */
export const useDayLabel = () => {
  const t = useTranslations("calendar");
  const formatDate = useDateFormatter();
  const locale = useDisplayLocale();
  const weekdayName = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long" }), [locale]);
  return useCallback(
    (iso: string, events: string[]) => {
      const day = t("userCalendar.day", {
        weekday: weekdayName.format(isoToDate(iso)),
        date: formatDate(iso, { style: "long" }),
      });
      return events.length ? t("userCalendar.dayWithEvents", { day, events: listInSentence(events, "conjunction", locale) }) : day;
    },
    [t, formatDate, weekdayName, locale],
  );
};
