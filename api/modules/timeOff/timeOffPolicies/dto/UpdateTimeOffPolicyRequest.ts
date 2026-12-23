import type { HolidayDayTerm } from "./HolidayDayTerm";
import { TimeOffPolicyPeriod } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyPeriod";
import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import { TimeOffPolicyCarryoverExpiryUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverExpiryUnit";
import { TimeOffPolicyCarryoverExpiryType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverExpiryType";
import { TimeOffPolicyCarryoverType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverType";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";
import { TimeOffPolicyEntitlementMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyEntitlementMode";
import { TimeOffPolicyRenewalType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyRenewalType";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";

export interface UpdateTimeOffPolicyRequest {
  /** The policy's one name, as typed — unique inside its leave type. Renaming is an ordinary save. */
  name: string;
  description: string | null;
  /** A tag colour but gray; null leaves it as it is. */
  color: string | null;

  unit: TimeOffPolicyUnit;

  paid: boolean;
  hiddenFromEmployees: boolean;


  countingMode: TimeOffPolicyCountingMode;

  entitlementGrantingMode: TimeOffPolicyEntitlementMode;

  yearlyQuota: number | null;
  unlimitedQuota: boolean;

  renewalType: TimeOffPolicyRenewalType;
  renewalFixedDay: number | null;
  renewalFixedMonth: number | null;

  carryoverType: TimeOffPolicyCarryoverType;
  carryoverLimit: number | null;

  carryoverExpiryType: TimeOffPolicyCarryoverExpiryType;
  carryoverExpiryValue: number | null;
  carryoverExpiryUnit: TimeOffPolicyCarryoverExpiryUnit | null;

  allowNegativeCarryover: boolean;
  negativeCarryoverLimit: number | null;

  allowNegativeBalance: boolean;
  maxNegativeBalance: number | null;
  negativeBalanceCappedByQuota: boolean;
  /** What somebody who joins part-way through a period gets for it. */
  firstPeriodGrant?: TimeOffGrantChoice;

  /** How often a full entitlement is given: `yearlyQuota` is what one of these gives. */
  period: TimeOffPolicyPeriod;
  /** Paid for this many days of a period, then unpaid; null while all of it is. */
  paidFirstDays: number | null;
  /** Without a yearly limit: how many days somebody takes before a heads-up is written. */
  headsUpAfterDays: number | null;
  /** Every so many years at the company gives so many more days, up to a most; null without it. */
  longServiceEveryYears: number | null;
  longServiceDays: number | null;
  longServiceMaxDays: number | null;
  /** How long a day for a holiday can be used, on the policy that holds such days; left out, it stays as it is. */
  takeLaterTerm?: HolidayDayTerm | null;
  takeLaterMonths?: number | null;
}
