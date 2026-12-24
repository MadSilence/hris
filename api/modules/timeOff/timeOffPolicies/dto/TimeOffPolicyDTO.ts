import type { HolidayDayLaw, HolidayDayTerm } from "./HolidayDayTerm";
import { TimeOffPolicyPeriod } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyPeriod";
import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import type { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRequestUnit";
import type { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyStatus";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";
import { TimeOffPolicyEntitlementMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyEntitlementMode";
import { TimeOffPolicyRenewalType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyRenewalType";
import { TimeOffPolicyCarryoverType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverType";
import { TimeOffPolicyCarryoverExpiryType } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverExpiryType";
import { TimeOffPolicyCarryoverExpiryUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCarryoverExpiryUnit";

export interface TimeOffPolicyDTO {
  id: string;
  companyId: string;
  leaveTypeId: string;

  name: string;
  description: string | null;

  status: TimeOffPolicyStatus;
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
  /** Holds the days given for holidays on a day off: noddo made it, and it can't be turned off or archived. */
  forHolidays?: boolean;
  takeLaterTerm?: HolidayDayTerm | null;
  /** Months after the holiday, for a time of the company's own. */
  takeLaterMonths?: number | null;
  /** Null while no country of the company's calendars names a time. */
  takeLaterLaw?: HolidayDayLaw | null;
  /** The country whose law the policy follows, so its rules can't be edited; null when they are the company's own. */
  lawCountry?: string | null;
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
   * The smallest piece a request may take: `HALF_DAY` (and `HOURS`, treated as half days for now) offers Morning and
   * Afternoon. Only on the policy list, `FULL_DAY` when it has no request rules; absent from a single policy's read.
   */
  minRequestUnit?: TimeOffRequestUnit | null;
}
