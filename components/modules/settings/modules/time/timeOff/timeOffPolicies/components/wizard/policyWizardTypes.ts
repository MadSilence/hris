import type { HolidayDayLaw, HolidayDayTerm } from "@/api/modules/timeOff/timeOffPolicies/dto";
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
  TimeOffPolicyPeriod,
  TimeOffPolicyRenewalType,
  TimeOffPolicyStatus,
  TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  TimeOffCertificateRequirementType,
  TimeOffRequestUnit,
  TimeOffRuleBreaks,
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
  TimeOffAccrualFrequency,
  TimeOffAccrualTiming,
  type TimeOffPolicyAccrualDTO,
  type UpdateTimeOffPolicyAccrualRequest,
} from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import type {
  TimeOffPolicyTenureRuleDTO,
  UpdateTimeOffPolicyTenureRulesRequest,
} from "@/api/modules/timeOff/timeOffPolicyTenureRules/dto";
import type { TimeOffPolicy } from "@/models/timeOff";

export type WizardTenureRule = {
  yearsOfService: string;
  bonusDays: string;
};

/** An optional setting: a chip until it is added, a row of its own after. */
export type PolicyRuleId =
  | "balanceLimit" | "belowZero"
  | "advance" | "past" | "shortest" | "longest" | "gap" | "note"
  | "longService" | "headsUp" | "paidFirst";

export type PolicyWizardValues = {
  /** The optional settings added to the policy; one left out is saved as not set. */
  rules: PolicyRuleId[];
  /** Long service gives its days in even steps, or at the years listed. */
  longServiceMode: "STEPS" | "YEARS";

  // Basics
  name: string;
  description: string;
  /** A tag colour, but not gray. */
  color: TagColor;
  unit: TimeOffPolicyUnit;
  paid: boolean;
  hiddenFromEmployees: boolean;

  // Entitlement & renewal
  unlimitedQuota: boolean;
  yearlyQuota: string;
  entitlementGrantingMode: TimeOffPolicyEntitlementMode;
  renewalType: TimeOffPolicyRenewalType;
  renewalFixedDay: string;
  renewalFixedMonth: string;
  /** What somebody who joins part-way through a period gets for it. */
  firstPeriodGrant: TimeOffGrantChoice;
  period: TimeOffPolicyPeriod;
  paidFirstDays: string;
  headsUpAfterDays: string;
  longServiceEveryYears: string;
  longServiceDays: string;
  longServiceMaxDays: string;
  /** The policy that holds the days given for holidays; its days come from the calendars. */
  forHolidays: boolean;
  /** How long such a day can be used. */
  takeLaterTerm: HolidayDayTerm;
  takeLaterMonths: string;
  /** Not a setting: what the law asks for at least. */
  takeLaterLaw: HolidayDayLaw | null;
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

  // Requests (request-rules)
  reqMinRequestUnit: TimeOffRequestUnit;
  reqMinDurationPerRequest: string;
  reqMaxDurationPerRequest: string;
  reqMinGapBetweenRequests: string;
  reqAllowPastRequests: boolean;
  reqPastLimitDays: string;
  reqNoticeRequiredEnabled: boolean;
  reqDefaultNoticeDays: string;
  reqCertificateRequirementType: TimeOffCertificateRequirementType;
  reqCertificateRequiredFromDuration: string;
  /** What happens to a request that breaks a rule, the balance and the waiting period included. */
  reqRuleBreaks: TimeOffRuleBreaks;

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

  // Tenure rewards (tenure-rules)
  tenureRules: WizardTenureRule[];

  // Editing (edit-rules)
  editEmployeeCanEditOwn: boolean;
  editAllowEditApproved: boolean;
  editAllowEditDuringActiveLeave: boolean;
  editRequiresReapproval: boolean;
  editManagerCanEditTeam: boolean;
  /** Taking back approved leave waits for a yes. */
  editCancelNeedsApproval: boolean;

  /**
   * The version the wizard was filled from (edit only), sent back so a colleague's save in between is
   * refused (E00409). Carried in the values, not read at save time, so a refetch cannot replace it.
   */
  version?: number;
};

const IN_UNIT = [
  "yearlyQuota", "carryoverLimit", "negativeCarryoverLimit", "maxNegativeBalance", "reqMinDurationPerRequest",
  "reqMaxDurationPerRequest", "reqCertificateRequiredFromDuration", "accrualAmount", "accrualCap",
  "longServiceDays", "longServiceMaxDays",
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
  rules: ["advance"],
  longServiceMode: "STEPS",

  name: "",
  description: "",
  color: POLICY_COLORS[0],
  unit: TimeOffPolicyUnit.Days,
  paid: true,
  hiddenFromEmployees: false,

  unlimitedQuota: false,
  yearlyQuota: "",
  entitlementGrantingMode: TimeOffPolicyEntitlementMode.Upfront,
  renewalType: TimeOffPolicyRenewalType.YearlyFixedDate,
  renewalFixedDay: "1",
  renewalFixedMonth: "1",
  firstPeriodGrant: "WHOLE_PERIOD",
  period: TimeOffPolicyPeriod.Year,
  paidFirstDays: "",
  headsUpAfterDays: "",
  longServiceEveryYears: "",
  longServiceDays: "",
  longServiceMaxDays: "",
  forHolidays: false,
  takeLaterTerm: "NO_LIMIT",
  takeLaterMonths: "",
  takeLaterLaw: null,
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

  countingMode: TimeOffPolicyCountingMode.WorkingDays,

  reqMinRequestUnit: TimeOffRequestUnit.HalfDay,
  reqMinDurationPerRequest: "",
  reqMaxDurationPerRequest: "",
  reqMinGapBetweenRequests: "",
  reqAllowPastRequests: false,
  reqPastLimitDays: "",
  reqNoticeRequiredEnabled: true,
  reqDefaultNoticeDays: "14",
  reqCertificateRequirementType: TimeOffCertificateRequirementType.None,
  reqCertificateRequiredFromDuration: "",
  reqRuleBreaks: TimeOffRuleBreaks.AskAnyway,

  eligEnabled: false,
  eligDelayValue: "",
  eligDelayUnit: TimeOffEligibilityDelayUnit.Months,
  eligReference: TimeOffEligibilityReference.HireDate,


  accrualFrequency: TimeOffAccrualFrequency.Monthly,
  accrualAmount: "",
  accrualCap: "",
  accrualTiming: TimeOffAccrualTiming.StartOfPeriod,
  accrueDuringWaiting: true,


  tenureRules: [],

  editEmployeeCanEditOwn: true,
  editAllowEditApproved: false,
  editAllowEditDuringActiveLeave: false,
  editRequiresReapproval: true,
  editManagerCanEditTeam: true,
  editCancelNeedsApproval: true,
};

const toNumber = (s: string): number | null => {
  const t = s.trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};



export type WizardStepId = "name" | "days" | "balance" | "requests" | "changes" | "timeAtWork" | "check";

/** The steps a policy is set up in, in order; a policy being edited has them all but the last. */
export const POLICY_STEPS = ["name", "days", "balance", "requests", "changes", "timeAtWork", "check"] as const satisfies readonly WizardStepId[];

/** The steps a policy that exists is changed in. The calendars give the days of the policy for holidays. */
export const editStepsOf = (v: Pick<PolicyWizardValues, "forHolidays">): readonly Exclude<WizardStepId, "check">[] =>
  v.forHolidays ? ["name", "balance", "requests", "changes"] : ["name", "days", "balance", "requests", "changes", "timeAtWork"];

/** The settings each step holds. */
const STEP_KEYS: Record<Exclude<WizardStepId, "check">, readonly (keyof PolicyWizardValues)[]> = {
  name: ["name", "description", "color", "hiddenFromEmployees"],
  days: [
    "unit", "paid", "paidFirstDays", "countingMode", "unlimitedQuota", "yearlyQuota", "headsUpAfterDays", "period",
    "entitlementGrantingMode", "renewalType", "renewalFixedDay", "renewalFixedMonth", "accrualFrequency", "accrualTiming",
  ],
  balance: [
    "carryoverType", "carryoverLimit", "carryoverExpiryType", "carryoverExpiryValue", "carryoverExpiryUnit", "accrualCap",
    "allowNegativeCarryover", "negativeCarryoverLimit", "allowNegativeBalance", "maxNegativeBalance", "negativeBalanceCappedByQuota",
    "takeLaterTerm", "takeLaterMonths",
  ],
  requests: [
    "reqMinRequestUnit", "reqMinDurationPerRequest", "reqMaxDurationPerRequest", "reqMinGapBetweenRequests",
    "reqAllowPastRequests", "reqPastLimitDays", "reqNoticeRequiredEnabled", "reqDefaultNoticeDays",
    "reqCertificateRequirementType", "reqCertificateRequiredFromDuration", "reqRuleBreaks",
  ],
  changes: [
    "editEmployeeCanEditOwn", "editAllowEditApproved", "editAllowEditDuringActiveLeave", "editRequiresReapproval",
    "editManagerCanEditTeam", "editCancelNeedsApproval",
  ],
  timeAtWork: [
    "eligEnabled", "eligDelayValue", "eligDelayUnit", "eligReference", "accrueDuringWaiting", "firstPeriodGrant",
    "longServiceMode", "longServiceEveryYears", "longServiceDays", "longServiceMaxDays", "tenureRules",
  ],
};

/** The steps whose settings differ from what the window opened with. */
export function changedSteps(opened: PolicyWizardValues, current: PolicyWizardValues): Exclude<WizardStepId, "check">[] {
  return (Object.keys(STEP_KEYS) as (keyof typeof STEP_KEYS)[]).filter((step) =>
    STEP_KEYS[step].some((key) => JSON.stringify(opened[key]) !== JSON.stringify(current[key])));
}

/** What adding a rule fills in, amounts of leave in days, and what taking it off empties. */
const RULE_VALUES: Record<PolicyRuleId, { on: Partial<PolicyWizardValues>; off: Partial<PolicyWizardValues> }> = {
  balanceLimit: { on: { accrualCap: "30" }, off: { accrualCap: "" } },
  belowZero: {
    on: { allowNegativeBalance: true, negativeBalanceCappedByQuota: false, maxNegativeBalance: "5", allowNegativeCarryover: true },
    off: {
      allowNegativeBalance: false, negativeBalanceCappedByQuota: false, maxNegativeBalance: "",
      allowNegativeCarryover: false, negativeCarryoverLimit: "",
    },
  },
  advance: {
    on: { reqNoticeRequiredEnabled: true, reqDefaultNoticeDays: "14" },
    off: { reqNoticeRequiredEnabled: false, reqDefaultNoticeDays: "" },
  },
  past: {
    on: { reqAllowPastRequests: true, reqPastLimitDays: "30" },
    off: { reqAllowPastRequests: false, reqPastLimitDays: "" },
  },
  shortest: { on: { reqMinDurationPerRequest: "1" }, off: { reqMinDurationPerRequest: "" } },
  longest: { on: { reqMaxDurationPerRequest: "10" }, off: { reqMaxDurationPerRequest: "" } },
  gap: { on: { reqMinGapBetweenRequests: "30" }, off: { reqMinGapBetweenRequests: "" } },
  note: {
    on: { reqCertificateRequirementType: TimeOffCertificateRequirementType.FromDuration, reqCertificateRequiredFromDuration: "3" },
    off: { reqCertificateRequirementType: TimeOffCertificateRequirementType.None, reqCertificateRequiredFromDuration: "" },
  },
  headsUp: { on: { headsUpAfterDays: "20" }, off: { headsUpAfterDays: "" } },
  paidFirst: { on: { paidFirstDays: "14" }, off: { paidFirstDays: "" } },
  longService: {
    on: { longServiceMode: "STEPS", longServiceEveryYears: "1", longServiceDays: "1", longServiceMaxDays: "5", tenureRules: [] },
    off: { longServiceEveryYears: "", longServiceDays: "", longServiceMaxDays: "", tenureRules: [] },
  },
};

export function withRule(values: PolicyWizardValues, rule: PolicyRuleId, hoursPerDay: number): PolicyWizardValues {
  const on = { ...RULE_VALUES[rule].on };
  if (values.unit === TimeOffPolicyUnit.Hours) {
    for (const key of IN_UNIT) if (on[key]) on[key] = String(Math.round(Number(on[key]) * hoursPerDay * 100) / 100);
  }
  return { ...values, ...on, rules: [...values.rules.filter((one) => one !== rule), rule] };
}

export function withoutRule(values: PolicyWizardValues, rule: PolicyRuleId): PolicyWizardValues {
  return { ...values, ...RULE_VALUES[rule].off, rules: values.rules.filter((one) => one !== rule) };
}

/** The rules a policy's stored settings amount to. */
function rulesOf(v: Omit<PolicyWizardValues, "rules">): PolicyRuleId[] {
  const has: [PolicyRuleId, boolean][] = [
    ["balanceLimit", v.accrualCap !== ""],
    ["belowZero", v.allowNegativeBalance],
    ["advance", v.reqNoticeRequiredEnabled],
    ["past", v.reqAllowPastRequests],
    ["shortest", v.reqMinDurationPerRequest !== ""],
    ["longest", v.reqMaxDurationPerRequest !== ""],
    ["gap", v.reqMinGapBetweenRequests !== ""],
    ["note", v.reqCertificateRequirementType !== TimeOffCertificateRequirementType.None],
    ["headsUp", v.headsUpAfterDays !== ""],
    ["paidFirst", v.paidFirstDays !== ""],
    ["longService", v.longServiceEveryYears !== "" || v.tenureRules.length > 0],
  ];
  return has.filter(([, on]) => on).map(([rule]) => rule);
}

/** The field of each rule that must hold a number while the rule is on. */
const RULE_NUMBER: Partial<Record<PolicyRuleId, keyof PolicyWizardValues>> = {
  balanceLimit: "accrualCap",
  advance: "reqDefaultNoticeDays",
  past: "reqPastLimitDays",
  shortest: "reqMinDurationPerRequest",
  longest: "reqMaxDurationPerRequest",
  gap: "reqMinGapBetweenRequests",
};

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
      const field = RULE_NUMBER[rule];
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

/** The step of long service, sent only in its own way: the server refuses both ways at once. */
const longServiceSteps = (v: PolicyWizardValues) => {
  const on = v.rules.includes("longService") && v.longServiceMode === "STEPS" && !v.unlimitedQuota;
  return {
    longServiceEveryYears: on ? toNumber(v.longServiceEveryYears) : null,
    longServiceDays: on ? toNumber(v.longServiceDays) : null,
    longServiceMaxDays: on ? toNumber(v.longServiceMaxDays) : null,
  };
};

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

    countingMode: v.countingMode,

    entitlementGrantingMode: v.entitlementGrantingMode,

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
    period: v.period,
    paidFirstDays: v.paid ? toNumber(v.paidFirstDays) : null,
    headsUpAfterDays: v.unlimitedQuota ? toNumber(v.headsUpAfterDays) : null,
    ...longServiceSteps(v),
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
    allowPastRequests: v.reqAllowPastRequests,
    pastLimitDays: v.reqAllowPastRequests ? toNumber(v.reqPastLimitDays) : null,
    noticeRequiredEnabled: v.reqNoticeRequiredEnabled,
    defaultNoticeDays: v.reqNoticeRequiredEnabled ? toNumber(v.reqDefaultNoticeDays) : null,
    certificateRequirementType: v.reqCertificateRequirementType,
    certificateRequiredFromDuration: isFromDuration
      ? toNumber(v.reqCertificateRequiredFromDuration)
      : null,
    ruleBreaks: v.reqRuleBreaks,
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
    cancelRequiresApproval: v.editCancelNeedsApproval,
    managerCanEditTeamRequests: v.editManagerCanEditTeam,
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
    tenureRules: (v.longServiceMode === "YEARS" ? v.tenureRules : [])
      .filter((t) => toNumber(t.yearsOfService) !== null && toNumber(t.bonusDays) !== null)
      .map((t) => ({
        yearsOfService: toNumber(t.yearsOfService) as number,
        bonusDays: toNumber(t.bonusDays) as number,
      })),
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

    countingMode: v.countingMode,

    entitlementGrantingMode: v.entitlementGrantingMode,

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
    period: v.period,
    paidFirstDays: v.paid ? toNumber(v.paidFirstDays) : null,
    headsUpAfterDays: v.unlimitedQuota ? toNumber(v.headsUpAfterDays) : null,
    ...longServiceSteps(v),
    ...(v.forHolidays && {
      takeLaterTerm: v.takeLaterTerm,
      takeLaterMonths: v.takeLaterTerm === "OWN" ? toNumber(v.takeLaterMonths) : null,
    }),
  };
}

const numToStr = (n: number | null | undefined): string =>
  n === null || n === undefined ? "" : String(n);

/** Prefill wizard values from an existing policy + its sub-resources (for the Edit flow). */
export function policyToWizardValues(
  policy: TimeOffPolicy,
  requestRules?: TimeOffPolicyRequestRulesDTO,
  editRules?: TimeOffPolicyEditRulesDTO,
  eligibility?: TimeOffPolicyEligibilityDTO,
  accrual?: TimeOffPolicyAccrualDTO,
  tenureRules?: TimeOffPolicyTenureRuleDTO[],
): PolicyWizardValues {
  const d = defaultPolicyWizardValues;
  const values: PolicyWizardValues = {
    ...d,

    version: policy.version,
    longServiceMode: (tenureRules?.length ?? 0) > 0 ? "YEARS" : "STEPS",

    // Basics
    name: policy.name,
    description: policy.description ?? "",
    color: toPolicyColor(policy.color),
    unit: policy.unit,
    paid: policy.paid,
    hiddenFromEmployees: policy.hiddenFromEmployees,

    // Entitlement & renewal
    unlimitedQuota: policy.unlimitedQuota,
    yearlyQuota: policy.unlimitedQuota ? d.yearlyQuota : numToStr(policy.yearlyQuota),
    entitlementGrantingMode: policy.entitlementGrantingMode,
    renewalType: policy.renewalType,
    renewalFixedDay: policy.renewalFixedDay != null ? numToStr(policy.renewalFixedDay) : d.renewalFixedDay,
    renewalFixedMonth:
      policy.renewalFixedMonth != null ? numToStr(policy.renewalFixedMonth) : d.renewalFixedMonth,

    firstPeriodGrant: policy.firstPeriodGrant ?? d.firstPeriodGrant,
    period: policy.period,
    paidFirstDays: numToStr(policy.paidFirstDays),
    headsUpAfterDays: numToStr(policy.headsUpAfterDays),
    longServiceEveryYears: numToStr(policy.longServiceEveryYears),
    longServiceDays: numToStr(policy.longServiceDays),
    longServiceMaxDays: numToStr(policy.longServiceMaxDays),
    forHolidays: policy.forHolidays ?? false,
    // A law that names no time any more limits nothing.
    takeLaterTerm: policy.takeLaterTerm === "LAW" && !policy.takeLaterLaw ? "NO_LIMIT" : policy.takeLaterTerm ?? "NO_LIMIT",
    takeLaterMonths: numToStr(policy.takeLaterMonths),
    takeLaterLaw: policy.takeLaterLaw ?? null,
    grantingModeLocked: policy.status !== TimeOffPolicyStatus.Draft || policy.restored === true,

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

    // Requests
    reqMinRequestUnit: requestRules?.minRequestUnit ?? d.reqMinRequestUnit,
    reqMinDurationPerRequest: numToStr(requestRules?.minDurationPerRequest),
    reqMaxDurationPerRequest: numToStr(requestRules?.maxDurationPerRequest),
    reqMinGapBetweenRequests: numToStr(requestRules?.minGapBetweenRequests),
    reqAllowPastRequests: requestRules?.allowPastRequests ?? d.reqAllowPastRequests,
    reqPastLimitDays: numToStr(requestRules?.pastLimitDays),
    reqNoticeRequiredEnabled: requestRules?.noticeRequiredEnabled ?? d.reqNoticeRequiredEnabled,
    reqDefaultNoticeDays: numToStr(requestRules?.defaultNoticeDays),
    reqCertificateRequirementType:
      requestRules?.certificateRequirementType ?? d.reqCertificateRequirementType,
    reqCertificateRequiredFromDuration: numToStr(requestRules?.certificateRequiredFromDuration),
    reqRuleBreaks: requestRules?.ruleBreaks ?? d.reqRuleBreaks,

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
    editCancelNeedsApproval: editRules?.cancelRequiresApproval ?? d.editCancelNeedsApproval,
  };
  return { ...values, rules: rulesOf(values) };
}

/** The window's values for a planned change: the policy as it is, with every section the change carries laid over it. */
export function plannedChangeToWizardValues(
  change: SaveTimeOffPolicyRequest,
  ...[policy, requestRules, editRules, eligibility, accrual, tenureRules]: Required<Parameters<typeof policyToWizardValues>>
): PolicyWizardValues {
  const row = { id: "", policyId: policy.id };
  return policyToWizardValues(
    {
      ...policy,
      ...change.policy,
      color: change.policy.color ?? policy.color,
      firstPeriodGrant: change.policy.firstPeriodGrant ?? policy.firstPeriodGrant,
      ...(change.policy.takeLaterTerm ? {} : { takeLaterTerm: policy.takeLaterTerm, takeLaterMonths: policy.takeLaterMonths }),
    },
    { ...requestRules, ...change.requestRules },
    { ...editRules, ...change.editRules },
    { ...eligibility, ...change.eligibility },
    { ...accrual, ...change.accrual },
    change.tenureRules ? change.tenureRules.tenureRules.map((r) => ({ ...row, ...r })) : tenureRules,
  );
}

/** How a new policy is approved until its Approval tab says otherwise: each person's manager. */
export const NEW_POLICY_APPROVAL: UpdateTimeOffPolicyApprovalSettingsRequest = {
  approvalRequired: true,
  approvalMode: "SEQUENTIAL",
  requiredApprovalsCount: null,
  approvers: [{ approverType: TimeOffPolicyApproverType.Manager, approverUserId: null, approvalOrder: 1 }],
};
