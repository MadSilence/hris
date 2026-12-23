import { TimeOffPolicyPeriod } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyPeriod";
import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyStatus";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";
import { TimeOffPolicyEntitlementMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyEntitlementMode";
import { TimeOffPolicyRenewalType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyRenewalType";
import { TimeOffPolicyCarryoverType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverType";
import { TimeOffPolicyCarryoverExpiryType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverExpiryType";
import { TimeOffPolicyCarryoverExpiryUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverExpiryUnit";

export interface CreateTimeOffPolicyRequest {
  leaveTypeId: string;

  name: string;
  description: string | null;
  /** A tag colour but gray; null lets the backend take the first one no other policy uses. */
  color: string | null;

  status: TimeOffPolicyStatus;
  unit: TimeOffPolicyUnit;

  paid: boolean;
  hiddenFromEmployees: boolean;

  effectiveDate: string | null;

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
}
