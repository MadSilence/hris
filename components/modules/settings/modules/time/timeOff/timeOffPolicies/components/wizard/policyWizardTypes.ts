import type {
  CreateTimeOffPolicyRequest,
  SaveTimeOffPolicyRequest,
  TimeOffPolicySettingsDTO,
  UpdateTimeOffPolicyRequest,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyEntitlementMode,
  TimeOffPolicyRenewalType,
  TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  TimeOffCertificateRequirementType,
  TimeOffRequestUnit,
  type UpdateTimeOffPolicyRequestRulesRequest,
} from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import type { UpdateTimeOffPolicyEditRulesRequest } from "@/api/modules/timeOff/timeOffPolicyEditRules/dto";
import {
  TimeOffPolicyApproverType,
  type UpdateTimeOffPolicyApprovalSettingsRequest,
} from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import type { UpdateTimeOffPolicyEligibilityRequest } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import type { UpdateTimeOffPolicyAccrualRequest } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import type { UpdateTimeOffPolicyTenureRulesRequest } from "@/api/modules/timeOff/timeOffPolicyTenureRules/dto";
import type { useTranslations } from "next-intl";
import {
  AMOUNT_FIELDS,
  fieldsOfStep,
  sectionOf,
  SETTINGS_STEPS,
  startingValues,
  storedValues,
  toNumber,
  type PolicyRuleId,
  type PolicyWizardValues,
  type SettingsStep,
} from "./policyFields";

export type { PolicyRuleId, PolicyWizardValues, SettingsStep, WizardTenureRule } from "./policyFields";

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
    ...Object.fromEntries(AMOUNT_FIELDS.map((key) => [key, turn(values[key])])),
    tenureRules: values.tenureRules.map((rule) => ({ ...rule, bonusDays: turn(rule.bonusDays) })),
    reqMinRequestUnit:
      values.reqMinRequestUnit === TimeOffRequestUnit.FullDay
        ? TimeOffRequestUnit.FullDay
        : toHours ? TimeOffRequestUnit.Hours : TimeOffRequestUnit.HalfDay,
    unit,
  };
};

export const defaultPolicyWizardValues: PolicyWizardValues = { rules: ["advance"], ...startingValues() };

export type WizardStepId = SettingsStep | "check";

/** The steps a policy is set up in, in order; a policy being edited has them all but the last. */
export const POLICY_STEPS = [...SETTINGS_STEPS, "check"] as const satisfies readonly WizardStepId[];

/** The steps a policy that exists is changed in. The calendars give the days of the policy for holidays. */
export const editStepsOf = (v: Pick<PolicyWizardValues, "forHolidays">): readonly SettingsStep[] =>
  v.forHolidays ? ["name", "balance", "requests", "changes"] : SETTINGS_STEPS;

/** The steps whose settings differ from what the window opened with. */
export function changedSteps(opened: PolicyWizardValues, current: PolicyWizardValues): SettingsStep[] {
  return SETTINGS_STEPS.filter((step) =>
    fieldsOfStep(step).some((key) => JSON.stringify(opened[key]) !== JSON.stringify(current[key])));
}

type PolicyRule = {
  /** What adding it fills in, amounts of leave in days, and what taking it off empties. */
  on: Partial<PolicyWizardValues>;
  off: Partial<PolicyWizardValues>;
  /** Whether a policy's stored settings amount to it. */
  isOn: (v: Omit<PolicyWizardValues, "rules">) => boolean;
  /** The field that must hold a number while it is on. */
  number?: keyof PolicyWizardValues;
};

const POLICY_RULES: Record<PolicyRuleId, PolicyRule> = {
  balanceLimit: { on: { accrualCap: "30" }, off: { accrualCap: "" }, isOn: (v) => v.accrualCap !== "", number: "accrualCap" },
  belowZero: {
    on: { allowNegativeBalance: true, negativeBalanceCappedByQuota: false, maxNegativeBalance: "5", allowNegativeCarryover: true },
    off: {
      allowNegativeBalance: false, negativeBalanceCappedByQuota: false, maxNegativeBalance: "",
      allowNegativeCarryover: false, negativeCarryoverLimit: "",
    },
    isOn: (v) => v.allowNegativeBalance,
  },
  advance: {
    on: { reqNoticeRequiredEnabled: true, reqDefaultNoticeDays: "14" },
    off: { reqNoticeRequiredEnabled: false, reqDefaultNoticeDays: "" },
    isOn: (v) => v.reqNoticeRequiredEnabled,
    number: "reqDefaultNoticeDays",
  },
  past: {
    on: { reqAllowPastRequests: true, reqPastLimitDays: "30" },
    off: { reqAllowPastRequests: false, reqPastLimitDays: "" },
    isOn: (v) => v.reqAllowPastRequests,
    number: "reqPastLimitDays",
  },
  shortest: {
    on: { reqMinDurationPerRequest: "1" },
    off: { reqMinDurationPerRequest: "" },
    isOn: (v) => v.reqMinDurationPerRequest !== "",
    number: "reqMinDurationPerRequest",
  },
  longest: {
    on: { reqMaxDurationPerRequest: "10" },
    off: { reqMaxDurationPerRequest: "" },
    isOn: (v) => v.reqMaxDurationPerRequest !== "",
    number: "reqMaxDurationPerRequest",
  },
  gap: {
    on: { reqMinGapBetweenRequests: "30" },
    off: { reqMinGapBetweenRequests: "" },
    isOn: (v) => v.reqMinGapBetweenRequests !== "",
    number: "reqMinGapBetweenRequests",
  },
  note: {
    on: { reqCertificateRequirementType: TimeOffCertificateRequirementType.FromDuration, reqCertificateRequiredFromDuration: "3" },
    off: { reqCertificateRequirementType: TimeOffCertificateRequirementType.None, reqCertificateRequiredFromDuration: "" },
    isOn: (v) => v.reqCertificateRequirementType !== TimeOffCertificateRequirementType.None,
  },
  headsUp: { on: { headsUpAfterDays: "20" }, off: { headsUpAfterDays: "" }, isOn: (v) => v.headsUpAfterDays !== "" },
  paidFirst: { on: { paidFirstDays: "14" }, off: { paidFirstDays: "" }, isOn: (v) => v.paidFirstDays !== "" },
  longService: {
    on: { longServiceMode: "STEPS", longServiceEveryYears: "1", longServiceDays: "1", longServiceMaxDays: "5", tenureRules: [] },
    off: { longServiceEveryYears: "", longServiceDays: "", longServiceMaxDays: "", tenureRules: [] },
    isOn: (v) => v.longServiceEveryYears !== "" || v.tenureRules.length > 0,
  },
};

export function withRule(values: PolicyWizardValues, rule: PolicyRuleId, hoursPerDay: number): PolicyWizardValues {
  const on = { ...POLICY_RULES[rule].on };
  if (values.unit === TimeOffPolicyUnit.Hours) {
    for (const key of AMOUNT_FIELDS) if (on[key]) on[key] = String(Math.round(Number(on[key]) * hoursPerDay * 100) / 100);
  }
  return { ...values, ...on, rules: [...values.rules.filter((one) => one !== rule), rule] };
}

export function withoutRule(values: PolicyWizardValues, rule: PolicyRuleId): PolicyWizardValues {
  return { ...values, ...POLICY_RULES[rule].off, rules: values.rules.filter((one) => one !== rule) };
}

const rulesOf = (v: Omit<PolicyWizardValues, "rules">): PolicyRuleId[] =>
  (Object.keys(POLICY_RULES) as PolicyRuleId[]).filter((rule) => POLICY_RULES[rule].isOn(v));

/** The longest time of its own a company can give for using a day. */
const MOST_MONTHS_TO_USE = 60;

const isAmount = (text: string, least = 0) => {
  const n = toNumber(text);
  return n !== null && n >= least;
};

/** Whether days are added in steps through the period. */
export const comesBitByBit = (v: PolicyWizardValues) =>
  !v.unlimitedQuota && v.entitlementGrantingMode === TimeOffPolicyEntitlementMode.Accrued;

/** Returns the first validation error for a step, or null if valid. */
export function validatePolicyStep(
  stepId: WizardStepId,
  v: PolicyWizardValues,
  t: ReturnType<typeof useTranslations<"timeOff">>,
): string | null {
  const ruleMissing = (...rules: PolicyRuleId[]) =>
    rules.some((rule) => {
      const field = POLICY_RULES[rule].number;
      return field !== undefined && v.rules.includes(rule) && !isAmount(String(v[field]));
    });
  switch (stepId) {
    case "name":
      return v.name.trim().length < 2 ? t("policyWizard.validation.name") : null;
    case "days": {
      if (v.rules.includes("paidFirst") && !(Number.isInteger(toNumber(v.paidFirstDays)) && isAmount(v.paidFirstDays, 1))) {
        return t("policyWizard.validation.paidFirst");
      }
      if (v.unlimitedQuota) {
        return v.rules.includes("headsUp") && !isAmount(v.headsUpAfterDays, 1) ? t("policyWizard.validation.headsUp") : null;
      }
      if (!isAmount(v.yearlyQuota)) return t("policyWizard.validation.quota");
      if (v.renewalType === TimeOffPolicyRenewalType.YearlyFixedDate) {
        const day = toNumber(v.renewalFixedDay);
        const month = toNumber(v.renewalFixedMonth);
        if (!day || !month || month > 12 || day > new Date(2024, month, 0).getDate()) return t("policyWizard.validation.yearStart");
      }
      return null;
    }
    case "balance": {
      if (v.forHolidays) {
        const least = v.takeLaterLaw?.months ?? 1;
        const months = toNumber(v.takeLaterMonths);
        const fits = months !== null && Number.isInteger(months) && months >= least && months <= MOST_MONTHS_TO_USE;
        return v.takeLaterTerm === "OWN" && !fits ? t("policyWizard.validation.takeLater", { least, most: MOST_MONTHS_TO_USE }) : null;
      }
      if (v.unlimitedQuota) return null;
      if (v.carryoverType === TimeOffPolicyCarryoverType.Limited && !isAmount(v.carryoverLimit)) {
        return t("policyWizard.validation.carryoverLimit");
      }
      if (
        v.carryoverType !== TimeOffPolicyCarryoverType.None &&
        v.carryoverExpiryType === TimeOffPolicyCarryoverExpiryType.AfterPeriod &&
        !isAmount(v.carryoverExpiryValue, 1)
      ) {
        return t("policyWizard.validation.carryoverExpiry");
      }
      if (comesBitByBit(v) && ruleMissing("balanceLimit")) return t("policyWizard.validation.rule");
      return null;
    }
    case "requests": {
      if (ruleMissing("advance", "past", "shortest", "longest", "gap")) return t("policyWizard.validation.rule");
      if (
        v.reqCertificateRequirementType === TimeOffCertificateRequirementType.FromDuration &&
        !isAmount(v.reqCertificateRequiredFromDuration)
      ) {
        return t("policyWizard.validation.rule");
      }
      if (
        v.rules.includes("shortest") && v.rules.includes("longest") &&
        Number(v.reqMinDurationPerRequest) > Number(v.reqMaxDurationPerRequest)
      ) {
        return t("policyWizard.validation.shortestOverLongest");
      }
      return null;
    }
    case "timeAtWork": {
      if (v.eligEnabled && !isAmount(v.eligDelayValue)) return t("policyWizard.validation.waitingPeriod");
      if (!v.rules.includes("longService") || v.unlimitedQuota) return null;
      if (v.longServiceMode === "STEPS") {
        const steps = [v.longServiceEveryYears, v.longServiceDays, v.longServiceMaxDays];
        return steps.every((one) => isAmount(one, 0.01)) ? null : t("policyWizard.validation.rule");
      }
      if (v.tenureRules.length === 0 || v.tenureRules.some((one) => !isAmount(one.yearsOfService) || !isAmount(one.bonusDays))) {
        return t("policyWizard.validation.tenureValues");
      }
      return new Set(v.tenureRules.map((one) => Number(one.yearsOfService))).size < v.tenureRules.length
        ? t("policyWizard.validation.tenureDistinct")
        : null;
    }
    default:
      return null;
  }
}

/** The settings of the holiday policy are left out: the server refuses them on a policy that is only being made. */
export function buildCreatePolicyRequest(
  v: PolicyWizardValues,
  leaveTypeId: string,
): CreateTimeOffPolicyRequest {
  const { takeLaterTerm: _term, takeLaterMonths: _months, ...terms } = buildUpdatePolicyRequest(v);
  return {
    leaveTypeId,
    ...terms,

  };
}

export const buildUpdatePolicyRequest = (v: PolicyWizardValues): UpdateTimeOffPolicyRequest => sectionOf(v, "policy");

export const buildRequestRulesRequest = (v: PolicyWizardValues): UpdateTimeOffPolicyRequestRulesRequest => sectionOf(v, "requestRules");

export const buildEditRulesRequest = (v: PolicyWizardValues): UpdateTimeOffPolicyEditRulesRequest => sectionOf(v, "editRules");

export const buildEligibilityRequest = (v: PolicyWizardValues): UpdateTimeOffPolicyEligibilityRequest => sectionOf(v, "eligibility");

export const buildAccrualRequest = (v: PolicyWizardValues): UpdateTimeOffPolicyAccrualRequest => sectionOf(v, "accrual");

export function buildTenureRulesRequest(
  v: PolicyWizardValues,
): UpdateTimeOffPolicyTenureRulesRequest {
  return {
    tenureRules: (v.longServiceMode === "YEARS" ? v.tenureRules : [])
      .filter((t) => toNumber(t.yearsOfService) !== null && toNumber(t.bonusDays) !== null)
      .map((t) => ({
        yearsOfService: toNumber(t.yearsOfService) as number,
        bonusDays: toNumber(t.bonusDays) as number,
      })),
  };
}

/** The window's values for a policy that exists. */
export function policyToWizardValues(stored: TimeOffPolicySettingsDTO): PolicyWizardValues {
  const values = { version: stored.policy.version, ...storedValues(stored) };
  return { ...values, rules: rulesOf(values) };
}

/** The window's values for a planned change: the policy as it is, with every section the change carries laid over it. */
export const plannedChangeToWizardValues = (change: SaveTimeOffPolicyRequest, stored: TimeOffPolicySettingsDTO): PolicyWizardValues =>
  policyToWizardValues({
    policy: {
      ...stored.policy,
      ...change.policy,
      color: change.policy.color ?? stored.policy.color,
      firstPeriodGrant: change.policy.firstPeriodGrant ?? stored.policy.firstPeriodGrant,
      ...(change.policy.takeLaterTerm
        ? {}
        : { takeLaterTerm: stored.policy.takeLaterTerm, takeLaterMonths: stored.policy.takeLaterMonths }),
    },
    requestRules: { ...stored.requestRules, ...change.requestRules },
    editRules: { ...stored.editRules, ...change.editRules },
    eligibility: { ...stored.eligibility, ...change.eligibility },
    accrual: { ...stored.accrual, ...change.accrual },
    tenureRules: { ...stored.tenureRules, ...change.tenureRules },
  });

/** How a new policy is approved until its Approval tab says otherwise: each person's manager. */
export const NEW_POLICY_APPROVAL: UpdateTimeOffPolicyApprovalSettingsRequest = {
  approvalRequired: true,
  approvalMode: "SEQUENTIAL",
  requiredApprovalsCount: null,
  approvers: [{ approverType: TimeOffPolicyApproverType.Manager, approverUserId: null, approvalOrder: 1 }],
};
