import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import type { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRequestUnit";
import type { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import type {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyCountingMode,
  TimeOffPolicyEntitlementMode,
  TimeOffPolicyPeriod,
  TimeOffPolicyRenewalType,
  TimeOffPolicyStatus,
  TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";

export interface TimeOffPolicy {
  id: string;
  companyId: string;
  leaveTypeId: string;

  name: string;
  description: string | null;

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
  firstPeriodGrant?: TimeOffGrantChoice | null;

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
  /** The parts of a draft somebody has been through: where its setup goes on from. */
  partsSetUp?: string[];
  /** How many people have it now; only on the list, for somebody who sees the policies' settings. */
  people?: number | null;
  /** Back from the archive and not activated yet: activating asks what its people get for the period running. */
  restored?: boolean | null;

  archivedAt: string | null;
  archivedBy: string | null;

  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;

  version: number;

  /** The policy's colour — a tag colour but gray: its bar on the calendars and its marker beside the name. */
  color: string;
  /** The category of the policy's leave type — a VACATION policy leads a person's balances. Only the list carries it. */
  leaveTypeCategory?: LeaveTypeCategory | null;
  /** The policy's leave type by name ("Vacation") — what Home writes, never the policy's own name. */
  leaveTypeName?: string | null;
  /**
   * The smallest piece a request may take: `HALF_DAY` (and `HOURS`, which behaves as half days until hours exist)
   * lets the request window offer Morning and Afternoon. Sent with the policy list only, `FULL_DAY` for a policy with
   * no request rules; absent from a single policy's read.
   */
  minRequestUnit?: TimeOffRequestUnit | null;
}
