"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";
import { dateToISO, parseMoment, useDateFormatter, useDisplayLocale, useTimeFormatter } from "@/lib/date";
import { formatAccountStatus } from "@/models/user/status";
import type { User } from "@/models/user/User";
import { shortDayName, weeklyHours, workingDaysText } from "@/components/modules/organization/modules/profile/lib/workSchedule";
import { RecordTags } from "../SystemField";
import type { DerivedRowKey } from "../../sectionPlan";

/** The rows this file draws; the others read their own data and the container draws them. */
type PlainRowKey = Exclude<DerivedRowKey, "overtime" | "holidayCalendar" | "timeOffPolicies">;

/** The worked-out rows the person's record itself carries for this reader. */
export const derivedRowsOf = (user: User): DerivedRowKey[] => {
  const rows: DerivedRowKey[] = [];
  if (user.workSchedule) rows.push("workSchedule");
  if (user.probationStatus) rows.push("probationStatus");
  if (user.lastSalaryReview) rows.push("lastSalaryReview");
  // Sent to the person and to whoever may manage their account — the same readers as the account's other facts.
  if (user.loginMethods) rows.push("accountStatus", "loginMethod", "lastLogin");
  return rows;
};

const ACCOUNT_TONES: Record<string, StatusTone> = {
  ACTIVE: "approved",
  INVITED: "pending",
  DRAFT: "draft",
  BLOCKED: "declined",
};

/** The row's label. */
export const useDerivedLabel = () => {
  const t = useTranslations("organization");
  return (key: PlainRowKey) => t(`profile.record.derived.${key}`);
};

/** Does the row hold nothing to show? Then a reader sees the pale name, an editor too: noddo fills these, not people. */
export const isDerivedEmpty = (user: User, key: DerivedRowKey): boolean => {
  switch (key) {
    case "accountStatus": return !user.accountStatus;
    case "loginMethod": return !user.loginMethods?.length;
    case "lastLogin": return !user.lastLoginAt;
    default: return false;
  }
};

/** A value noddo works out about the person: always plain text or a chip, never a field — in Edit too. */
export const DerivedValue: React.FC<{ user: User; rowKey: PlainRowKey }> = ({ user, rowKey }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const formatTime = useTimeFormatter();
  const locale = useDisplayLocale();

  switch (rowKey) {
    case "workSchedule": {
      const schedule = user.workSchedule;
      if (!schedule) return null;
      return (
        <>
          {t("profile.record.workSchedule", {
            days: workingDaysText(schedule.workingDays, (day) => shortDayName(day, locale)),
            hours: weeklyHours(schedule.weeklyMinutes, locale),
          })}
        </>
      );
    }
    case "probationStatus":
      return user.probationStatus === "PASSED"
        ? <StatusBadge status="approved" icon={Tick02Icon} label={t("profile.record.probation.passed")}/>
        : <StatusBadge status="in-progress" label={t("profile.record.probation.inProgress")}/>;
    case "lastSalaryReview":
      return <>{formatDate(user.lastSalaryReview, { style: "medium" })}</>;
    case "accountStatus": {
      const code = (user.accountStatus ?? "").toUpperCase();
      return (
        <StatusBadge
          status={ACCOUNT_TONES[code] ?? "info"}
          label={code === "ACTIVE" ? tCommon("status.active") : formatAccountStatus(tCommon, code)}
        />
      );
    }
    case "loginMethod":
      return (
        <RecordTags
          values={(user.loginMethods ?? []).map((method) => ({ id: method, name: t(`profile.record.loginMethods.${method}`) }))}
        />
      );
    case "lastLogin": {
      const at = user.lastLoginAt;
      const today = dateToISO(new Date()) === dateToISO(parseMoment(at));
      return (
        <span suppressHydrationWarning>
          {today
            ? t("profile.record.lastLoginToday", { time: formatTime(at) })
            : t("profile.record.lastLoginOn", { date: formatDate(at, { style: "medium" }), time: formatTime(at) })}
        </span>
      );
    }
    default:
      return null;
  }
};
