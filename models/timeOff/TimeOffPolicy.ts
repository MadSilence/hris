import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import type { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRequestUnit";
import type { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import type {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyCountingMode,
  TimeOffPolicyEntitlementMode,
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
  includePublicHolidays: boolean;

  entitlementGrantingMode: TimeOffPolicyEntitlementMode;
  allowRequestsInAdvanceOfAccrual: boolean;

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
