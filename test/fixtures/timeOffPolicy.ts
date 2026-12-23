import {
  CreateTimeOffPolicyRequest,
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyCountingMode,
  TimeOffPolicyDTO,
  TimeOffPolicyEntitlementMode,
  TimeOffPolicyPeriod,
  TimeOffPolicyRenewalType,
  TimeOffPolicyStatus,
  TimeOffPolicyUnit,
  UpdateTimeOffPolicyRequest,
} from "@/api/modules/timeOff/timeOffPolicies/dto";

/**
 * Complete, valid time-off policy shapes for tests. Build from these and override only what the test is about, so a
 * new required field lands here instead of breaking every suite's inline literal.
 */

export const timeOffPolicyCreateRequest = (
  overrides: Partial<CreateTimeOffPolicyRequest> = {},
): CreateTimeOffPolicyRequest => ({
  leaveTypeId: "leave-type-id",

  name: "Vacation",
  description: null,
  color: "ocean",

  status: TimeOffPolicyStatus.Draft,
  unit: TimeOffPolicyUnit.Days,

  paid: true,
  hiddenFromEmployees: false,

  effectiveDate: null,

  countingMode: TimeOffPolicyCountingMode.WorkingDays,

  entitlementGrantingMode: TimeOffPolicyEntitlementMode.Upfront,

  yearlyQuota: 20,
  unlimitedQuota: false,

  renewalType: TimeOffPolicyRenewalType.YearlyFixedDate,
  renewalFixedDay: 1,
  renewalFixedMonth: 1,

  period: TimeOffPolicyPeriod.Year,
  paidFirstDays: null,
  headsUpAfterDays: null,
  longServiceEveryYears: null,
  longServiceDays: null,
  longServiceMaxDays: null,

  carryoverType: TimeOffPolicyCarryoverType.None,
  carryoverLimit: null,

  carryoverExpiryType: TimeOffPolicyCarryoverExpiryType.Never,
  carryoverExpiryValue: null,
  carryoverExpiryUnit: null,

  allowNegativeCarryover: false,
  negativeCarryoverLimit: null,

  allowNegativeBalance: false,
  maxNegativeBalance: null,
  negativeBalanceCappedByQuota: false,

  ...overrides,
});

export const timeOffPolicyUpdateRequest = (
  overrides: Partial<UpdateTimeOffPolicyRequest> = {},
): UpdateTimeOffPolicyRequest => {
  // The update carries the name too: renaming is an ordinary save.
  const { leaveTypeId, status, ...shared } = timeOffPolicyCreateRequest();

  // Referenced so the destructure reads as deliberate rather than as a mistake.
  void leaveTypeId;
  void status;

  return { ...shared, ...overrides };
};

export const timeOffPolicyDto = (
  overrides: Partial<TimeOffPolicyDTO> = {},
): TimeOffPolicyDTO => ({
  ...timeOffPolicyCreateRequest(),

  id: "policy-id",
  color: "ocean",
  companyId: "company-id",

  status: TimeOffPolicyStatus.Active,

  archivedAt: null,
  archivedBy: null,

  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  createdBy: null,
  updatedBy: null,

  version: 0,

  ...overrides,
});
