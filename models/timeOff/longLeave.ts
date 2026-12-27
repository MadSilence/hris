import { TimeOffPolicyCountingMode, TimeOffPolicyRenewalType, TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";

/** A year of long leave. Balances and requests stay in days: this is only how a whole amount is read. */
const DAYS_IN_YEAR = 360;
const DAYS_IN_WEEK = 7;

/**
 * Leave given once and counted in calendar days, the way a law says it: "3 years", "14 weeks". Null for anything else,
 * so four weeks of vacation a year stay "28 days", and for an amount that is neither whole years nor whole weeks.
 */
export const longLeaveOf = (
  policy: { unit: string; countingMode: string; renewalType: string } | null | undefined,
  days: number,
): { unit: "years" | "weeks"; count: number } | null => {
  if (
    !policy || days <= 0
    || policy.unit !== TimeOffPolicyUnit.Days
    || policy.countingMode !== TimeOffPolicyCountingMode.CalendarDays
    || policy.renewalType !== TimeOffPolicyRenewalType.Manual
  ) return null;
  if (days % DAYS_IN_YEAR === 0) return { unit: "years", count: days / DAYS_IN_YEAR };
  if (days % DAYS_IN_WEEK === 0) return { unit: "weeks", count: days / DAYS_IN_WEEK };
  return null;
};
