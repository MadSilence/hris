"use client";

import { useTranslations } from "next-intl";
import { useDateFormatter } from "@/lib/date";
import type { Employment, EmploymentChangeReason } from "@/models/user/Employment";
import { EMPLOYMENT_REASONS, LEAVING_TYPES } from "@/models/user/Employment";
import { durationOf } from "@/components/modules/organization/modules/profile/lib/tenure";

const isReason = (value: string | null | undefined): value is EmploymentChangeReason =>
  value === "REHIRED" || (EMPLOYMENT_REASONS as readonly string[]).includes(value ?? "");

const isLeavingType = (value: string | null | undefined): value is (typeof LEAVING_TYPES)[number] =>
  (LEAVING_TYPES as readonly string[]).includes(value ?? "");

/** The words the Employment card and its windows say about an employment: its span, its reason, how it ended. */
export const useEmploymentWords = () => {
  const t = useTranslations("organization");
  const formatDate = useDateFormatter();
  const date = (iso: string | null | undefined) => (iso ? formatDate(iso, { style: "medium" }) : "");

  const reason = (value: string | null | undefined): string | null =>
    isReason(value) ? t(`profile.employment.reasons.${value}`) : null;

  const leavingType = (value: string | null | undefined): string | null =>
    isLeavingType(value) ? t(`profile.employment.leavingTypes.${value}`) : null;

  /** "12 Jun 2023 – 31 Dec 2026 (3y 6m)"; the bracket only once a month has passed. */
  const span = (from: string | null | undefined, to: string | null | undefined): string => {
    const duration = durationOf(t, from, undefined, to);
    return duration
      ? t("profile.employment.spanWithDuration", { from: date(from), to: date(to), duration })
      : t("profile.employment.span", { from: date(from), to: date(to) });
  };

  /** How an earlier employment ended, in one word: the next one's reason, or the leaving's type. */
  const endingShort = (e: Pick<Employment, "endedBy" | "endReason">): string | null =>
    e.endedBy === "LEAVING" ? leavingType(e.endReason) : reason(e.endReason);

  /** The same, as the Earlier window says it: "Ended by a promotion", "Voluntary". */
  const endingLong = (e: Pick<Employment, "endedBy" | "endReason">): string | null => {
    if (e.endedBy === "LEAVING") return leavingType(e.endReason) ?? t("profile.employment.left");
    if (e.endedBy === "NEW_EMPLOYMENT") return t("profile.employment.endedBy", { reason: e.endReason ?? "none" });
    return null;
  };

  const line = (spanText: string, ending: string | null) =>
    ending ? t("profile.employment.line", { span: spanText, ending }) : spanText;

  return { date, reason, leavingType, span, endingShort, endingLong, line };
};

/** "Product designer · Senior · Design": what an earlier employment was, its names joined as they were then. */
export const employmentTitleOf = (e: Pick<Employment, "jobName" | "levelName" | "teamNames">): string =>
  [e.jobName, e.levelName, ...(e.teamNames ?? [])].filter(Boolean).join(" · ");
