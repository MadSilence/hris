"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import type { TemplateVersion } from "@/models/documentTemplates";

/** A version's day; with the time when another was published the same day. */
export const useVersionDates = (versions: TemplateVersion[]) => {
  const t = useTranslations("documentTemplates.versions");
  const dates = useShortDates();
  const time = useTimeFormatter();
  return React.useCallback(
    (version: Pick<TemplateVersion, "number" | "publishedAt">): string => {
      const date = dates.date(version.publishedAt);
      const shared = versions.some((v) => v.number !== version.number && dates.date(v.publishedAt) === date);
      return shared ? t("dateAndTime", { date, time: time(version.publishedAt) }) : date;
    },
    [versions, dates, time, t],
  );
};
