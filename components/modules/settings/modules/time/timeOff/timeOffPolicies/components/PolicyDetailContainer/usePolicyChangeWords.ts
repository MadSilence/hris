"use client";

import { useTranslations } from "next-intl";
import { TAG_COLOR_LABELS, toTagColor } from "@/lib/theme/tags";
import { useDateFormatter } from "@/lib/date";

/** Counted settings: the value is written with what it counts. */
const COUNTED = [
  "yearlyQuota", "paidFirstDays", "headsUpAfterDays", "accrualAmount", "accrualCap", "carryoverLimit", "carryoverExpiryValue",
  "negativeCarryoverLimit", "maxNegativeBalance", "minDurationPerRequest", "maxDurationPerRequest", "minGapBetweenRequests",
  "maximumRequestDaysPerYear", "pastLimitDays", "defaultNoticeDays", "certificateRequiredFromDuration", "eligibilityDelayValue",
  "longServiceEveryYears", "longServiceDays", "longServiceMaxDays", "requiredApprovalsCount", "renewalFixedDay", "renewalFixedMonth",
] as const;

/** Switches and choices: each value has its own words. */
const CHOSEN = [
  "hiddenFromEmployees", "unit", "paid", "countingMode", "unlimitedQuota", "period", "renewalType", "entitlementGrantingMode",
  "firstPeriodGrant", "accrualFrequency", "accrualTiming", "accrueDuringWaitingPeriod", "carryoverType", "carryoverExpiryType",
  "carryoverExpiryUnit", "allowNegativeCarryover", "allowNegativeBalance", "negativeBalanceCappedByQuota", "minRequestUnit",
  "allowPastRequests", "noticeRequiredEnabled", "certificateRequirementType", "employeeCanEditOwnRequests",
  "managerCanEditTeamRequests", "allowEditApprovedRequests", "allowEditDuringActiveLeave", "editRequiresReapproval",
  "cancelRequiresApproval", "eligibilityDelayEnabled", "eligibilityDelayUnit", "eligibilityReference", "approvalRequired", "approvalMode",
] as const;

/** Too long or too deep for a line: only that it changed. */
const NAMED_ONLY = ["description", "tenureRules", "approvers", "approvalRules"] as const;

const within = <T extends string>(list: readonly T[], field: string): field is T => (list as readonly string[]).includes(field);

/** What one change of the journal says: the old value and the new one, or only what was changed. */
export const usePolicyChangeWords = () => {
  const t = useTranslations("timeOff.policyHistory");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();

  const words = (field: string, raw: unknown): string => {
    if (raw === null || raw === undefined || raw === "") return t("notSet");
    if (within(COUNTED, field)) return t(`counted.${field}`, { count: Number(raw) || 0 });
    if (within(CHOSEN, field)) return t(`chosen.${field}`, { value: String(raw) });
    if (field === "color") return tCommon(TAG_COLOR_LABELS[toTagColor(String(raw))]);
    if (field === "effectiveDate") return formatDate(String(raw), { style: "medium" });
    return String(raw);
  };

  return (change: { field: string; was: unknown; now: unknown }): { was: string | null; now: string } =>
    within(NAMED_ONLY, change.field) || [change.was, change.now].some((one) => typeof one === "object" && one !== null)
      ? { was: null, now: within(NAMED_ONLY, change.field) ? t(`only.${change.field}`) : t("changed") }
      : { was: words(change.field, change.was), now: words(change.field, change.now) };
};
