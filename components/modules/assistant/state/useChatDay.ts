"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { formatDayThisWeek, useCompanyDateStyle, useDisplayLanguage, type WeekDayIndex } from "@/lib/date";

/**
 * A chat's day in a list: "Today", the weekday for the six days before it ("Fri"), then the short date ("24 Nov").
 * The window is the last seven days, not the company's week, so a Monday still names last Friday's chat.
 */
export const useChatDay = () => {
  const language = useDisplayLanguage();
  const dateStyle = useCompanyDateStyle();
  const t = useTranslations("common");
  return React.useCallback(
    (value: string, today: Date = new Date()) =>
      formatDayThisWeek(value, {
        language,
        dateStyle,
        today,
        weekStartsOn: ((today.getDay() + 1) % 7) as WeekDayIndex,
        todayLabel: t("values.today"),
      }),
    [language, dateStyle, t],
  );
};
