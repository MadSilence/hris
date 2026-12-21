import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import type { useTranslations } from "next-intl";
import { POLICY_COLORS, toPolicyColor, type TagColor } from "@/lib/theme/tags";
import type {
  CreateTimeOffPolicyRequest,
  SaveTimeOffPolicyRequest,
  UpdateTimeOffPolicyRequest,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyCountingMode,
  TimeOffPolicyEntitlementMode,
  TimeOffPolicyRenewalType,
  TimeOffPolicyStatus,
  TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  TimeOffCertificateRequirementType,
  TimeOffRequestUnit,
  type TimeOffPolicyRequestRulesDTO,
  type UpdateTimeOffPolicyRequestRulesRequest,
} from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import type {
  TimeOffPolicyEditRulesDTO,
  UpdateTimeOffPolicyEditRulesRequest,
} from "@/api/modules/timeOff/timeOffPolicyEditRules/dto";
import {
  TimeOffPolicyApproverType,
  type UpdateTimeOffPolicyApprovalSettingsRequest,
} from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import {
  TimeOffEligibilityDelayUnit,
  TimeOffEligibilityReference,
  type TimeOffPolicyEligibilityDTO,
  type UpdateTimeOffPolicyEligibilityRequest,
} from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import {
  TimeOffRestrictionBehavior,
  TimeOffRestrictionRecurrence,
  TimeOffRestrictionScope,
  TimeOffRestrictionType,
  type TimeOffPolicyRestrictionDTO,
  type UpdateTimeOffPolicyRestrictionsRequest,
} from "@/api/modules/timeOff/timeOffPolicyRestrictions/dto";
import {
  TimeOffAccrualFrequency,
  TimeOffAccrualTiming,
  type TimeOffPolicyAccrualDTO,
  type UpdateTimeOffPolicyAccrualRequest,
} from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import type {
  TimeOffPolicyTenureRuleDTO,
  UpdateTimeOffPolicyTenureRulesRequest,
} from "@/api/modules/timeOff/timeOffPolicyTenureRules/dto";
import type { TimeOffPolicy, TimeOffPolicyApprovalSettings } from "@/models/timeOff";

/** The user on a specific-user approval step (compatible with UserPickerField's PickedUser); on edit-prefill
 *  only `id` is known and the name is resolved in the UI. */
export type WizardApproverUser = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
};

export type WizardApprover = {
  type: TimeOffPolicyApproverType;
  user: WizardApproverUser | null;
};

/** One row of the Restrictions step: a blackout or a coverage cap, which share a scope and a block-or-warn outcome. */
export type WizardRestriction = {
  type: TimeOffRestrictionType;
  scope: TimeOffRestrictionScope;
  behavior: TimeOffRestrictionBehavior;
  name: string;
  /** BLACKOUT */
  startDate: string;
  endDate: string;
  recurrence: TimeOffRestrictionRecurrence;
  /** COVERAGE_CAP */
  maxUsersAway: string;
};

export type WizardTenureRule = {
  yearsOfService: string;
  bonusDays: string;
};

export type PolicyWizardValues = {
  // Basics
  name: string;
  description: string;
  /** A tag colour, but not gray. */
  color: TagColor;
  unit: TimeOffPolicyUnit;
  paid: boolean;
  hiddenFromEmployees: boolean;
  effectiveDate: string;

  // Entitlement & renewal
  unlimitedQuota: boolean;
  yearlyQuota: string;
  entitlementGrantingMode: TimeOffPolicyEntitlementMode;
  renewalType: TimeOffPolicyRenewalType;
  renewalFixedDay: string;
  renewalFixedMonth: string;
  /** What somebody who joins part-way through a period gets for it. */
  firstPeriodGrant: TimeOffGrantChoice;
  /** The granting mode is settled: people already hold balances granted by it. */
  grantingModeLocked: boolean;

  // Carryover & balance
  carryoverType: TimeOffPolicyCarryoverType;
  carryoverLimit: string;
  carryoverExpiryType: TimeOffPolicyCarryoverExpiryType;
  carryoverExpiryValue: string;
  carryoverExpiryUnit: TimeOffPolicyCarryoverExpiryUnit;
  allowNegativeCarryover: boolean;
  negativeCarryoverLimit: string;
  allowNegativeBalance: boolean;
  maxNegativeBalance: string;
  negativeBalanceCappedByQuota: boolean;

  // Counting
  countingMode: TimeOffPolicyCountingMode;
  includePublicHolidays: boolean;

  // Requests (request-rules)
  reqMinRequestUnit: TimeOffRequestUnit;
  reqMinDurationPerRequest: string;
  reqMaxDurationPerRequest: string;
  reqMinGapBetweenRequests: string;
  reqMaxRequestDaysPerYear: string;
  reqAllowPastRequests: boolean;
  reqPastLimitDays: string;
  reqNoticeRequiredEnabled: boolean;
  reqDefaultNoticeDays: string;
  reqCertificateRequirementType: TimeOffCertificateRequirementType;
  reqCertificateRequiredFromDuration: string;

  // Approvals (approval-settings)
  apprRequiresApproval: boolean;
  /** How a set of approvers decides; N_OF_M expresses "any two of these three". */
  apprMode: "SEQUENTIAL" | "ALL" | "N_OF_M";
  /** Only for N_OF_M: how many of the listed approvers have to sign. */
  apprRequiredCount: string;
  apprApprovers: WizardApprover[];
  /**
   * Whose holders decide a step that resolves to nobody (a leaver, an empty manager step, an approver
   * away with nobody standing in). `apprFallbackDefault`: not chosen yet on new settings, so nothing is
   * sent and the backend gives the mandatory Admin role.
   */
  apprFallbackDefault: boolean;
  apprFallbackRoleId: string | null;
  apprFallbackRoleName: string | null;

  // Eligibility (eligibility)
  eligEnabled: boolean;
  eligDelayValue: string;
  eligDelayUnit: TimeOffEligibilityDelayUnit;
  eligReference: TimeOffEligibilityReference;


  // Accrual (accrual) — applies only when entitlementGrantingMode === ACCRUED
  accrualFrequency: TimeOffAccrualFrequency;
  accrualAmount: string;
  accrualCap: string;
  /** When a period's days land: as it opens, or once it has been lived through. */
  accrualTiming: TimeOffAccrualTiming;
  /** Whether days accumulate during a waiting period the person cannot yet take leave in. */
  accrueDuringWaiting: boolean;

  // Restrictions: blackouts and coverage caps together
  restrictions: WizardRestriction[];

  // Tenure rewards (tenure-rules)
  tenureRules: WizardTenureRule[];

  // Editing (edit-rules)
  editEmployeeCanEditOwn: boolean;
  editAllowEditApproved: boolean;
  editAllowEditDuringActiveLeave: boolean;
  editRequiresReapproval: boolean;
  editManagerCanEditTeam: boolean;

  /**
   * The version the wizard was filled from (edit only), sent back so a colleague's save in between is
   * refused (E00409). Carried in the values, not read at save time, so a refetch cannot replace it.
   */
  version?: number;
};

const IN_UNIT = [
  "yearlyQuota", "carryoverLimit", "negativeCarryoverLimit", "maxNegativeBalance", "reqMinDurationPerRequest",
  "reqMaxDurationPerRequest", "reqMaxRequestDaysPerYear", "reqCertificateRequiredFromDuration", "accrualAmount", "accrualCap",
] as const satisfies readonly (keyof PolicyWizardValues)[];

/** The policy's own numbers in another unit, a day being the company's working day; blanks stay blank. */
export const inUnit = (values: PolicyWizardValues, unit: TimeOffPolicyUnit, hoursPerDay: number): PolicyWizardValues => {
  if (values.unit === unit) return values;
  const toHours = unit === TimeOffPolicyUnit.Hours;
  const turn = (text: string) => {
    const n = toNumber(text);
    return n === null ? text : String(Math.round((toHours ? n * hoursPerDay : n / hoursPerDay) * 100) / 100);
  };
  return {
    ...values,
    ...Object.fromEntries(IN_UNIT.map((key) => [key, turn(values[key])])),
    tenureRules: values.tenureRules.map((rule) => ({ ...rule, bonusDays: turn(rule.bonusDays) })),
    reqMinRequestUnit:
      values.reqMinRequestUnit === TimeOffRequestUnit.FullDay
        ? TimeOffRequestUnit.FullDay
        : toHours ? TimeOffRequestUnit.Hours : TimeOffRequestUnit.HalfDay,
    unit,
  };
};

export const defaultPolicyWizardValues: PolicyWizardValues = {
  name: "",
  description: "",
  color: POLICY_COLORS[0],
  unit: TimeOffPolicyUnit.Days,
  paid: true,
  hiddenFromEmployees: false,
  effectiveDate: "",

  unlimitedQuota: false,
  yearlyQuota: "20",
  entitlementGrantingMode: TimeOffPolicyEntitlementMode.Upfront,
  renewalType: TimeOffPolicyRenewalType.YearlyFixedDate,
  renewalFixedDay: "1",
  renewalFixedMonth: "1",
  firstPeriodGrant: "WHOLE_PERIOD",
  grantingModeLocked: false,

  carryoverType: TimeOffPolicyCarryoverType.None,
  carryoverLimit: "",
  carryoverExpiryType: TimeOffPolicyCarryoverExpiryType.Never,
  carryoverExpiryValue: "",
  carryoverExpiryUnit: TimeOffPolicyCarryoverExpiryUnit.Months,
  allowNegativeCarryover: false,
  negativeCarryoverLimit: "",
  allowNegativeBalance: false,
  maxNegativeBalance: "",
  negativeBalanceCappedByQuota: false,

  countingMode: TimeOffPolicyCountingMode.CalendarDays,
  includePublicHolidays: false,

  reqMinRequestUnit: TimeOffRequestUnit.FullDay,
  reqMinDurationPerRequest: "",
  reqMaxDurationPerRequest: "",
  reqMinGapBetweenRequests: "",
  reqMaxRequestDaysPerYear: "",
  reqAllowPastRequests: false,
  reqPastLimitDays: "",
  reqNoticeRequiredEnabled: false,
  reqDefaultNoticeDays: "",
  reqCertificateRequirementType: TimeOffCertificateRequirementType.None,
  reqCertificateRequiredFromDuration: "",

  apprRequiresApproval: false,
  apprMode: "ALL",
  apprRequiredCount: "1",
  apprApprovers: [{ type: TimeOffPolicyApproverType.Manager, user: null }],
  apprFallbackDefault: true,
  apprFallbackRoleId: null,
  apprFallbackRoleName: null,

  eligEnabled: false,
  eligDelayValue: "",
  eligDelayUnit: TimeOffEligibilityDelayUnit.Months,
  eligReference: TimeOffEligibilityReference.HireDate,


  accrualFrequency: TimeOffAccrualFrequency.Monthly,
  accrualAmount: "",
  accrualCap: "",
  accrualTiming: TimeOffAccrualTiming.EndOfPeriod,
  accrueDuringWaiting: true,

  restrictions: [],

  tenureRules: [],

  editEmployeeCanEditOwn: true,
  editAllowEditApproved: false,
  editAllowEditDuringActiveLeave: false,
  editRequiresReapproval: true,
  editManagerCanEditTeam: true,
};

const toNumber = (s: string): number | null => {
  const t = s.trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};



export type WizardStepId =
  | "basics"
  | "entitlement"
  | "accrual"
  | "carryover"
  | "counting"
  | "requests"
  | "approvals"
  | "eligibility"
  | "restrictions"
  | "tenure"
  | "editing"
  | "review";

/** Returns the first validation error for a step, or null if valid. */
export function validatePolicyStep(
  stepId: WizardStepId,
  v: PolicyWizardValues,
  t: ReturnType<typeof useTranslations<"timeOff">>,
): string | null {
  switch (stepId) {
    case "basics": {
      if (v.name.trim().length < 2) return t("policyWizard.validation.name");
      return null;
    }
    case "entitlement": {
      if (!v.unlimitedQuota) {
        const q = toNumber(v.yearlyQuota);
        if (q === null || q < 0) return t("policyWizard.validation.quota");
      }
      if (v.renewalType === TimeOffPolicyRenewalType.YearlyFixedDate) {
        const d = toNumber(v.renewalFixedDay);
        const m = toNumber(v.renewalFixedMonth);
        if (d === null || d < 1 || d > 31) return t("policyWizard.validation.renewalDay");
        if (m === null || m < 1 || m > 12) return t("policyWizard.validation.renewalMonth");
      }
      return null;
    }
    case "carryover": {
      if (v.carryoverType === TimeOffPolicyCarryoverType.Limited) {
        const l = toNumber(v.carryoverLimit);
        if (l === null || l < 0) return t("policyWizard.validation.carryoverLimit");
      }
      if (
        v.carryoverType !== TimeOffPolicyCarryoverType.None &&
        v.carryoverExpiryType === TimeOffPolicyCarryoverExpiryType.AfterPeriod
      ) {
        const val = toNumber(v.carryoverExpiryValue);
        if (val === null || val <= 0) return t("policyWizard.validation.carryoverExpiry");
      }
      return null;
    }
    case "requests": {
      if (
        v.reqCertificateRequirementType === TimeOffCertificateRequirementType.FromDuration &&
        toNumber(v.reqCertificateRequiredFromDuration) === null
      ) {
        return t("policyWizard.validation.certificateDuration");
      }
      if (v.reqNoticeRequiredEnabled && toNumber(v.reqDefaultNoticeDays) === null) {
        return t("policyWizard.validation.noticeDays");
      }
      if (v.reqAllowPastRequests && toNumber(v.reqPastLimitDays) === null) {
        return t("policyWizard.validation.pastLimit");
      }
      return null;
    }
    case "approvals": {
      if (v.apprRequiresApproval) {
        if (v.apprApprovers.length < 1) return t("policyWizard.validation.approvalStep");
        if (
          v.apprApprovers.some(
            (a) => a.type === TimeOffPolicyApproverType.SpecificUser && !a.user,
          )
        ) {
          return t("policyWizard.validation.specificUser");
        }
        if (v.apprMode === "N_OF_M") {
          // As the API enforces: "any 3 of these 2" could never be approved.
          const n = toNumber(v.apprRequiredCount);
          if (n === null || n < 1) return t("policyWizard.validation.requiredCount");
          if (n > v.apprApprovers.length) {
            return t("policyWizard.validation.tooFewApprovers", { listed: v.apprApprovers.length, needed: n });
          }
        }
      }
      return null;
    }
    case "eligibility": {
      if (v.eligEnabled) {
        const n = toNumber(v.eligDelayValue);
        if (n === null || n < 0) {
          return t("policyWizard.validation.waitingPeriod");
        }
      }
      return null;
    }

    case "accrual": {
      if (v.entitlementGrantingMode === TimeOffPolicyEntitlementMode.Accrued) {
        const amount = toNumber(v.accrualAmount);
        if (amount !== null && amount < 0) {
          return t("policyWizard.validation.accrualAmount");
        }
        const cap = toNumber(v.accrualCap);
        if (cap !== null && cap < 0) {
          return t("policyWizard.validation.accrualCap");
        }
      }
      return null;
    }
    case "restrictions": {
      for (const r of v.restrictions) {
        if (r.type === TimeOffRestrictionType.Blackout) {
          if (!r.startDate || !r.endDate) {
            return t("policyWizard.validation.blackoutDates");
          }
          if (r.endDate < r.startDate && r.recurrence !== TimeOffRestrictionRecurrence.Yearly) {
            return t("policyWizard.validation.blackoutOrder");
          }
        } else {
          const n = toNumber(r.maxUsersAway);
          if (n === null || n < 0) {
            return t("policyWizard.validation.coverageCap");
          }
        }
      }
      return null;
    }
    case "tenure": {
      const seenYears = new Set<number>();
      for (const tier of v.tenureRules) {
        const years = toNumber(tier.yearsOfService);
        const bonus = toNumber(tier.bonusDays);
        if (years === null || years < 0 || bonus === null || bonus < 0) {
          return t("policyWizard.validation.tenureValues");
        }
        if (seenYears.has(years)) {
          return t("policyWizard.validation.tenureDistinct");
        }
        seenYears.add(years);
      }
      return null;
    }
    default:
      return null;
  }
}

export function buildCreatePolicyRequest(
  v: PolicyWizardValues,
  leaveTypeId: string,
  activate: boolean,
): CreateTimeOffPolicyRequest {
  const isLimited = v.carryoverType === TimeOffPolicyCarryoverType.Limited;
  const isAfterPeriod =
    v.carryoverType !== TimeOffPolicyCarryoverType.None &&
    v.carryoverExpiryType === TimeOffPolicyCarryoverExpiryType.AfterPeriod;
  const usesFixedDate = v.renewalType === TimeOffPolicyRenewalType.YearlyFixedDate;

  return {
    leaveTypeId,

    name: v.name.trim(),
    description: v.description.trim() || null,
    color: v.color,

    status: activate ? TimeOffPolicyStatus.Active : TimeOffPolicyStatus.Draft,
    unit: v.unit,

    paid: v.paid,
    hiddenFromEmployees: v.hiddenFromEmployees,

    effectiveDate: v.effectiveDate || null,

    countingMode: v.countingMode,
    includePublicHolidays: v.includePublicHolidays,

    entitlementGrantingMode: v.entitlementGrantingMode,
    allowRequestsInAdvanceOfAccrual: false,

    yearlyQuota: v.unlimitedQuota ? null : toNumber(v.yearlyQuota),
    unlimitedQuota: v.unlimitedQuota,

    renewalType: v.renewalType,
    renewalFixedDay: usesFixedDate ? toNumber(v.renewalFixedDay) : null,
    renewalFixedMonth: usesFixedDate ? toNumber(v.renewalFixedMonth) : null,

    carryoverType: v.carryoverType,
    carryoverLimit: isLimited ? toNumber(v.carryoverLimit) : null,

    carryoverExpiryType: isAfterPeriod
      ? TimeOffPolicyCarryoverExpiryType.AfterPeriod
      : TimeOffPolicyCarryoverExpiryType.Never,
    carryoverExpiryValue: isAfterPeriod ? toNumber(v.carryoverExpiryValue) : null,
    carryoverExpiryUnit: isAfterPeriod ? v.carryoverExpiryUnit : null,

    allowNegativeCarryover: v.allowNegativeCarryover,
    negativeCarryoverLimit: v.allowNegativeCarryover ? toNumber(v.negativeCarryoverLimit) : null,

    allowNegativeBalance: v.allowNegativeBalance,
    maxNegativeBalance: v.allowNegativeBalance ? toNumber(v.maxNegativeBalance) : null,
    negativeBalanceCappedByQuota: v.negativeBalanceCappedByQuota,
    firstPeriodGrant: v.firstPeriodGrant,
  };
}

export function buildRequestRulesRequest(
  v: PolicyWizardValues,
): UpdateTimeOffPolicyRequestRulesRequest {
  const isFromDuration =
    v.reqCertificateRequirementType === TimeOffCertificateRequirementType.FromDuration;
  return {
    minRequestUnit: v.reqMinRequestUnit,
    minDurationPerRequest: toNumber(v.reqMinDurationPerRequest),
    maxDurationPerRequest: toNumber(v.reqMaxDurationPerRequest),
    minGapBetweenRequests: toNumber(v.reqMinGapBetweenRequests),
    maximumRequestDaysPerYear: toNumber(v.reqMaxRequestDaysPerYear),
    allowPastRequests: v.reqAllowPastRequests,
    pastLimitDays: v.reqAllowPastRequests ? toNumber(v.reqPastLimitDays) : null,
    noticeRequiredEnabled: v.reqNoticeRequiredEnabled,
    defaultNoticeDays: v.reqNoticeRequiredEnabled ? toNumber(v.reqDefaultNoticeDays) : null,
    certificateRequirementType: v.reqCertificateRequirementType,
    certificateRequiredFromDuration: isFromDuration
      ? toNumber(v.reqCertificateRequiredFromDuration)
      : null,
  };
}

export function buildEditRulesRequest(
  v: PolicyWizardValues,
): UpdateTimeOffPolicyEditRulesRequest {
  return {
    employeeCanEditOwnRequests: v.editEmployeeCanEditOwn,
    allowEditApprovedRequests: v.editAllowEditApproved,
    allowEditDuringActiveLeave: v.editAllowEditDuringActiveLeave,
    editRequiresReapproval: v.editRequiresReapproval,
    managerCanEditTeamRequests: v.editManagerCanEditTeam,
  };
}

export function buildApprovalRequest(
  v: PolicyWizardValues,
): UpdateTimeOffPolicyApprovalSettingsRequest {
  // "Approval off" is a value the policy carries, not the absence of a settings row.
  return {
    approvalRequired: v.apprRequiresApproval,
    approvalMode: v.apprMode,
    requiredApprovalsCount:
      v.apprMode === "N_OF_M" ? toNumber(v.apprRequiredCount) ?? 1 : null,
    // The fallback role: a chosen one, "none" said explicitly, or (not chosen on new settings) nothing,
    // and the backend gives the mandatory Admin role.
    fallbackRoleId: v.apprFallbackDefault ? null : v.apprFallbackRoleId,
    ...(v.apprFallbackDefault || v.apprFallbackRoleId ? {} : { noFallbackRole: true }),
    approvers: v.apprApprovers.map((a, i) => ({
      approverType: a.type,
      approverUserId:
        a.type === TimeOffPolicyApproverType.SpecificUser ? a.user?.id ?? null : null,
      approvalOrder: i + 1,
    })),
  };
}

export function buildEligibilityRequest(
  v: PolicyWizardValues,
): UpdateTimeOffPolicyEligibilityRequest {
  return {
    eligibilityDelayEnabled: v.eligEnabled,
    eligibilityDelayValue: v.eligEnabled ? toNumber(v.eligDelayValue) : null,
    eligibilityDelayUnit: v.eligDelayUnit,
    eligibilityReference: v.eligReference,
  };
}

export function buildTenureRulesRequest(
  v: PolicyWizardValues,
): UpdateTimeOffPolicyTenureRulesRequest {
  return {
    tenureRules: v.tenureRules
      .filter((t) => toNumber(t.yearsOfService) !== null && toNumber(t.bonusDays) !== null)
      .map((t) => ({
        yearsOfService: toNumber(t.yearsOfService) as number,
        bonusDays: toNumber(t.bonusDays) as number,
      })),
  };
}

export function buildRestrictionsRequest(
  v: PolicyWizardValues,
): UpdateTimeOffPolicyRestrictionsRequest {
  return {
    restrictions: v.restrictions.map((r) => {
      const blackout = r.type === TimeOffRestrictionType.Blackout;
      return {
        restrictionType: r.type,
        scope: r.scope,
        behavior: r.behavior,
        name: r.name.trim() || null,
        // Each type carries its own payload only: the API refuses a mixture.
        startDate: blackout ? r.startDate : null,
        endDate: blackout ? r.endDate : null,
        recurrence: blackout ? r.recurrence : TimeOffRestrictionRecurrence.None,
        maxUsersAway: blackout ? null : toNumber(r.maxUsersAway),
      };
    }),
  };
}

export function buildAccrualRequest(
  v: PolicyWizardValues,
): UpdateTimeOffPolicyAccrualRequest {
  return {
    accrualFrequency: v.accrualFrequency,
    accrualAmount: toNumber(v.accrualAmount),
    accrualCap: toNumber(v.accrualCap),
    accrualTiming: v.accrualTiming,
    accrueDuringWaitingPeriod: v.accrueDuringWaiting,
  };
}

export function buildUpdatePolicyRequest(v: PolicyWizardValues): UpdateTimeOffPolicyRequest {
  const isLimited = v.carryoverType === TimeOffPolicyCarryoverType.Limited;
  const isAfterPeriod =
    v.carryoverType !== TimeOffPolicyCarryoverType.None &&
    v.carryoverExpiryType === TimeOffPolicyCarryoverExpiryType.AfterPeriod;
  const usesFixedDate = v.renewalType === TimeOffPolicyRenewalType.YearlyFixedDate;

  return {
    name: v.name.trim(),
    description: v.description.trim() || null,
    color: v.color,

    unit: v.unit,

    paid: v.paid,
    hiddenFromEmployees: v.hiddenFromEmployees,

    effectiveDate: v.effectiveDate || null,

    countingMode: v.countingMode,
    includePublicHolidays: v.includePublicHolidays,

    entitlementGrantingMode: v.entitlementGrantingMode,
    allowRequestsInAdvanceOfAccrual: false,

    yearlyQuota: v.unlimitedQuota ? null : toNumber(v.yearlyQuota),
    unlimitedQuota: v.unlimitedQuota,

    renewalType: v.renewalType,
    renewalFixedDay: usesFixedDate ? toNumber(v.renewalFixedDay) : null,
    renewalFixedMonth: usesFixedDate ? toNumber(v.renewalFixedMonth) : null,

    carryoverType: v.carryoverType,
    carryoverLimit: isLimited ? toNumber(v.carryoverLimit) : null,

    carryoverExpiryType: isAfterPeriod
      ? TimeOffPolicyCarryoverExpiryType.AfterPeriod
      : TimeOffPolicyCarryoverExpiryType.Never,
    carryoverExpiryValue: isAfterPeriod ? toNumber(v.carryoverExpiryValue) : null,
    carryoverExpiryUnit: isAfterPeriod ? v.carryoverExpiryUnit : null,

    allowNegativeCarryover: v.allowNegativeCarryover,
    negativeCarryoverLimit: v.allowNegativeCarryover ? toNumber(v.negativeCarryoverLimit) : null,

    allowNegativeBalance: v.allowNegativeBalance,
    maxNegativeBalance: v.allowNegativeBalance ? toNumber(v.maxNegativeBalance) : null,
    negativeBalanceCappedByQuota: v.negativeBalanceCappedByQuota,
    firstPeriodGrant: v.firstPeriodGrant,
  };
}

const numToStr = (n: number | null | undefined): string =>
  n === null || n === undefined ? "" : String(n);

/** Prefill wizard values from an existing policy + its sub-resources (for the Edit flow). */
export function policyToWizardValues(
  policy: TimeOffPolicy,
  requestRules?: TimeOffPolicyRequestRulesDTO,
  editRules?: TimeOffPolicyEditRulesDTO,
  approval?: TimeOffPolicyApprovalSettings,
  eligibility?: TimeOffPolicyEligibilityDTO,
  accrual?: TimeOffPolicyAccrualDTO,
  restrictions?: TimeOffPolicyRestrictionDTO[],
  tenureRules?: TimeOffPolicyTenureRuleDTO[],
): PolicyWizardValues {
  const d = defaultPolicyWizardValues;
  const hasApprovers = (approval?.approvers.length ?? 0) > 0;
  // "Requires approval" is the policy's own answer, not inferred from the approver list. `configured`
  // distinguishes "nobody has set this up" from "set up, and the answer is no".
  const requiresApproval = approval?.configured
    ? approval.approvalRequired
    : hasApprovers;

  return {
    ...d,

    version: policy.version,

    // Basics
    name: policy.name,
    description: policy.description ?? "",
    color: toPolicyColor(policy.color),
    unit: policy.unit,
    paid: policy.paid,
    hiddenFromEmployees: policy.hiddenFromEmployees,
    effectiveDate: policy.effectiveDate ?? "",

    // Entitlement & renewal
    unlimitedQuota: policy.unlimitedQuota,
    yearlyQuota: policy.unlimitedQuota ? d.yearlyQuota : numToStr(policy.yearlyQuota),
    entitlementGrantingMode: policy.entitlementGrantingMode,
    renewalType: policy.renewalType,
    renewalFixedDay: policy.renewalFixedDay != null ? numToStr(policy.renewalFixedDay) : d.renewalFixedDay,
    renewalFixedMonth:
      policy.renewalFixedMonth != null ? numToStr(policy.renewalFixedMonth) : d.renewalFixedMonth,

    firstPeriodGrant: policy.firstPeriodGrant ?? d.firstPeriodGrant,
    grantingModeLocked: policy.status === TimeOffPolicyStatus.Active || policy.restored === true,

    // Carryover & balance
    carryoverType: policy.carryoverType,
    carryoverLimit: numToStr(policy.carryoverLimit),
    carryoverExpiryType: policy.carryoverExpiryType,
    carryoverExpiryValue: numToStr(policy.carryoverExpiryValue),
    carryoverExpiryUnit: policy.carryoverExpiryUnit ?? d.carryoverExpiryUnit,
    allowNegativeCarryover: policy.allowNegativeCarryover,
    negativeCarryoverLimit: numToStr(policy.negativeCarryoverLimit),
    allowNegativeBalance: policy.allowNegativeBalance,
    maxNegativeBalance: numToStr(policy.maxNegativeBalance),
    negativeBalanceCappedByQuota: policy.negativeBalanceCappedByQuota,

    // Counting
    countingMode: policy.countingMode,
    includePublicHolidays: policy.includePublicHolidays,

    // Requests
    reqMinRequestUnit: requestRules?.minRequestUnit ?? d.reqMinRequestUnit,
    reqMinDurationPerRequest: numToStr(requestRules?.minDurationPerRequest),
    reqMaxDurationPerRequest: numToStr(requestRules?.maxDurationPerRequest),
    reqMinGapBetweenRequests: numToStr(requestRules?.minGapBetweenRequests),
    reqMaxRequestDaysPerYear: numToStr(requestRules?.maximumRequestDaysPerYear),
    reqAllowPastRequests: requestRules?.allowPastRequests ?? d.reqAllowPastRequests,
    reqPastLimitDays: numToStr(requestRules?.pastLimitDays),
    reqNoticeRequiredEnabled: requestRules?.noticeRequiredEnabled ?? d.reqNoticeRequiredEnabled,
    reqDefaultNoticeDays: numToStr(requestRules?.defaultNoticeDays),
    reqCertificateRequirementType:
      requestRules?.certificateRequirementType ?? d.reqCertificateRequirementType,
    reqCertificateRequiredFromDuration: numToStr(requestRules?.certificateRequiredFromDuration),

    // Approvals
    apprRequiresApproval: requiresApproval,
    apprMode: approval?.approvalMode ?? d.apprMode,
    apprRequiredCount:
      approval?.requiredApprovalsCount != null
        ? numToStr(approval.requiredApprovalsCount)
        : d.apprRequiredCount,
    apprApprovers: hasApprovers
      ? approval!.approvers.map((a) => ({
          type: a.approverType,
          user: a.approverUserId ? { id: a.approverUserId } : null,
        }))
      : d.apprApprovers,
    apprFallbackDefault: !approval?.configured,
    apprFallbackRoleId: approval?.configured ? approval.fallbackRoleId ?? null : null,
    apprFallbackRoleName: approval?.configured ? approval.fallbackRoleName ?? null : null,

    // Eligibility
    eligEnabled: eligibility?.eligibilityDelayEnabled ?? d.eligEnabled,
    eligDelayValue: numToStr(eligibility?.eligibilityDelayValue),
    eligDelayUnit: eligibility?.eligibilityDelayUnit ?? d.eligDelayUnit,
    eligReference: eligibility?.eligibilityReference ?? d.eligReference,

    // Accrual
    accrualFrequency: accrual?.accrualFrequency ?? d.accrualFrequency,
    accrualAmount: numToStr(accrual?.accrualAmount),
    accrualCap: numToStr(accrual?.accrualCap),
    accrualTiming: accrual?.accrualTiming ?? d.accrualTiming,
    accrueDuringWaiting: accrual?.accrueDuringWaitingPeriod ?? d.accrueDuringWaiting,

    // Restrictions: blackouts and coverage caps, one list
    restrictions: (restrictions ?? []).map((r) => ({
      type: r.restrictionType,
      scope: r.scope,
      behavior: r.behavior,
      name: r.name ?? "",
      startDate: r.startDate ?? "",
      endDate: r.endDate ?? "",
      recurrence: r.recurrence,
      maxUsersAway: numToStr(r.maxUsersAway),
    })),

    // Tenure rewards
    tenureRules: (tenureRules ?? []).map((t) => ({
      yearsOfService: numToStr(t.yearsOfService),
      bonusDays: numToStr(t.bonusDays),
    })),

    // Editing
    editEmployeeCanEditOwn: editRules?.employeeCanEditOwnRequests ?? d.editEmployeeCanEditOwn,
    editAllowEditApproved: editRules?.allowEditApprovedRequests ?? d.editAllowEditApproved,
    editAllowEditDuringActiveLeave:
      editRules?.allowEditDuringActiveLeave ?? d.editAllowEditDuringActiveLeave,
    editRequiresReapproval: editRules?.editRequiresReapproval ?? d.editRequiresReapproval,
    editManagerCanEditTeam: editRules?.managerCanEditTeamRequests ?? d.editManagerCanEditTeam,
  };
}

/** The wizard's values for a planned change: the policy as it is, with every section the change carries laid over it. */
export function plannedChangeToWizardValues(
  change: SaveTimeOffPolicyRequest,
  ...[policy, requestRules, editRules, approval, eligibility, accrual, restrictions, tenureRules]: Required<
    Parameters<typeof policyToWizardValues>
  >
): PolicyWizardValues {
  const row = { id: "", policyId: policy.id };
  const fallbackRoleId =
    change.approval?.fallbackRoleId ?? (change.approval?.noFallbackRole ? null : approval.fallbackRoleId);
  const values = policyToWizardValues(
    {
      ...policy,
      ...change.policy,
      color: change.policy.color ?? policy.color,
      firstPeriodGrant: change.policy.firstPeriodGrant ?? policy.firstPeriodGrant,
    },
    { ...requestRules, ...change.requestRules },
    { ...editRules, ...change.editRules },
    change.approval
      ? {
          ...approval,
          ...change.approval,
          configured: true,
          fallbackRoleId,
          fallbackRoleName: fallbackRoleId === approval.fallbackRoleId ? approval.fallbackRoleName : null,
          approvers: change.approval.approvers.map((a) => ({ ...a, id: "" })),
        }
      : approval,
    { ...eligibility, ...change.eligibility },
    { ...accrual, ...change.accrual },
    change.restrictions ? change.restrictions.restrictions.map((r) => ({ ...row, ...r })) : restrictions,
    change.tenureRules ? change.tenureRules.tenureRules.map((r) => ({ ...row, ...r })) : tenureRules,
  );
  // Nobody chose a fallback role, there or on the policy: the default, which is not the same as "none".
  const stillDefault =
    !approval.configured && !change.approval?.fallbackRoleId && !change.approval?.noFallbackRole;
  return stillDefault ? { ...values, apprFallbackDefault: true } : values;
}

/**
 * Whether any `appr*` value changed since the wizard opened. The backend reads unconfigured approval as
 * "required, an administrator decides" while the wizard shows "not required", so an untouched,
 * unconfigured approval is left out of the save.
 */
export function approvalStepChanged(opened: PolicyWizardValues, current: PolicyWizardValues): boolean {
  const keys = (Object.keys(current) as (keyof PolicyWizardValues)[]).filter((k) => k.startsWith("appr"));
  return keys.some((k) => JSON.stringify(opened[k]) !== JSON.stringify(current[k]));
}
