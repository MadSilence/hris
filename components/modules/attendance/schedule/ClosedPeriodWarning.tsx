"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { InlineAlert } from "@/components/desact/alert";
import { useShortDates } from "@/lib/date";

/** A schedule dated back into a closed pay period: said, not refused — leave and hours there still follow it. */
export const ClosedPeriodWarning: FC<{ from: string; closedUntil: string | null | undefined }> = ({ from, closedUntil }) => {
  const t = useTranslations("attendance");
  const { date } = useShortDates();
  if (!from || !closedUntil || from > closedUntil) return null;
  return <InlineAlert tone="pending">{t("schedule.closedPeriod", { date: date(closedUntil) })}</InlineAlert>;
};
