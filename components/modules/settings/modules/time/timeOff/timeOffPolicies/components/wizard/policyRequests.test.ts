import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyEntitlementMode,
  TimeOffPolicyRenewalType,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffCertificateRequirementType } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { policyRequestOf } from "../policySetup";
import { CHOSEN_SETTINGS, COUNTED_SETTINGS } from "./policyFields";
import {
  buildCreatePolicyRequest,
  buildUpdatePolicyRequest,
  changedSteps,
  defaultPolicyWizardValues,
  type PolicyWizardValues,
} from "./policyWizardTypes";

/** As the server would receive it. */
const sent = (body: unknown): unknown => JSON.parse(JSON.stringify(body));

const full: PolicyWizardValues = {
  ...defaultPolicyWizardValues,
  rules: ["balanceLimit", "belowZero", "advance", "past", "shortest", "longest", "gap", "note", "paidFirst", "longService"],
  name: "  Vacation ",
  description: " Twenty five days ",
  hiddenFromEmployees: true,
  yearlyQuota: "25",
  entitlementGrantingMode: TimeOffPolicyEntitlementMode.Accrued,
  renewalFixedDay: "6",
  renewalFixedMonth: "4",
  firstPeriodGrant: "PRORATED",
  paidFirstDays: "14",
  headsUpAfterDays: "20",
  longServiceEveryYears: "2",
  longServiceDays: "1",
  longServiceMaxDays: "5",
  takeLaterTerm: "OWN",
  takeLaterMonths: "9",
  carryoverType: TimeOffPolicyCarryoverType.Limited,
  carryoverLimit: "5",
  carryoverExpiryType: TimeOffPolicyCarryoverExpiryType.AfterPeriod,
  carryoverExpiryValue: "3",
  allowNegativeCarryover: true,
  negativeCarryoverLimit: "2",
  allowNegativeBalance: true,
  maxNegativeBalance: "4.5",
  reqMinDurationPerRequest: "1",
  reqMaxDurationPerRequest: "10",
  reqMinGapBetweenRequests: "30",
  reqAllowPastRequests: true,
  reqPastLimitDays: "7",
  reqCertificateRequirementType: TimeOffCertificateRequirementType.FromDuration,
  reqCertificateRequiredFromDuration: "3",
  eligEnabled: true,
  eligDelayValue: "6",
  accrualAmount: "2",
  accrualCap: "30",
  tenureRules: [{ yearsOfService: "5", bonusDays: "2" }],
  version: 7,
};

const fullTerms = {
  name: "Vacation",
  description: "Twenty five days",
  color: defaultPolicyWizardValues.color,
  unit: "DAYS",
  paid: true,
  hiddenFromEmployees: true,
  countingMode: "WORKING_DAYS",
  entitlementGrantingMode: "ACCRUED",
  yearlyQuota: 25,
  unlimitedQuota: false,
  renewalType: "YEARLY_FIXED_DATE",
  renewalFixedDay: 6,
  renewalFixedMonth: 4,
  carryoverType: "LIMITED",
  carryoverLimit: 5,
  carryoverExpiryType: "AFTER_PERIOD",
  carryoverExpiryValue: 3,
  carryoverExpiryUnit: "MONTHS",
  allowNegativeCarryover: true,
  negativeCarryoverLimit: 2,
  allowNegativeBalance: true,
  maxNegativeBalance: 4.5,
  negativeBalanceCappedByQuota: false,
  firstPeriodGrant: "PRORATED",
  period: "YEAR",
  paidFirstDays: 14,
  headsUpAfterDays: null,
  longServiceEveryYears: 2,
  longServiceDays: 1,
  longServiceMaxDays: 5,
};

const unlimited: PolicyWizardValues = {
  ...full,
  rules: ["advance", "headsUp", "longService"],
  description: "  ",
  paid: false,
  unlimitedQuota: true,
  renewalType: TimeOffPolicyRenewalType.Anniversary,
  carryoverType: TimeOffPolicyCarryoverType.None,
  carryoverExpiryUnit: TimeOffPolicyCarryoverExpiryUnit.Days,
  allowNegativeCarryover: false,
  allowNegativeBalance: false,
};

const unlimitedTerms = {
  ...fullTerms,
  description: null,
  paid: false,
  yearlyQuota: null,
  unlimitedQuota: true,
  renewalType: "ANNIVERSARY",
  renewalFixedDay: null,
  renewalFixedMonth: null,
  carryoverType: "NONE",
  carryoverLimit: null,
  carryoverExpiryType: "NEVER",
  carryoverExpiryValue: null,
  carryoverExpiryUnit: null,
  allowNegativeCarryover: false,
  negativeCarryoverLimit: null,
  allowNegativeBalance: false,
  maxNegativeBalance: null,
  paidFirstDays: null,
  headsUpAfterDays: 20,
  longServiceEveryYears: null,
  longServiceDays: null,
  longServiceMaxDays: null,
};

const holidays: PolicyWizardValues = { ...full, forHolidays: true };

describe("what a new policy sends", () => {
  it.each([
    ["with every setting", full, fullTerms],
    ["without a limit", unlimited, unlimitedTerms],
    ["for holidays, whose time to use a day the server refuses here", holidays, fullTerms],
  ])("%s", (_name, values, terms) => {
    const body = sent(buildCreatePolicyRequest(values, "type-1")) as Record<string, unknown>;
    expect(body).toEqual({ leaveTypeId: "type-1", ...terms });
  });
});

describe("what a changed policy sends", () => {
  it.each([
    ["with every setting", full, fullTerms],
    ["without a limit", unlimited, unlimitedTerms],
    ["for holidays, with a time of the company's own", holidays, { ...fullTerms, takeLaterTerm: "OWN", takeLaterMonths: 9 }],
    [
      "for holidays, with the law's time",
      { ...holidays, takeLaterTerm: "LAW" as const },
      { ...fullTerms, takeLaterTerm: "LAW", takeLaterMonths: null },
    ],
  ])("%s", (_name, values, terms) => {
    // The text and not the object: the order of the settings is part of what is pinned.
    expect(JSON.stringify(buildUpdatePolicyRequest(values))).toBe(JSON.stringify(terms));
  });

  it("carries every part but the approval, with the version it was opened with", () => {
    const { policy: _policy, ...parts } = policyRequestOf(full);
    expect(JSON.stringify(parts)).toBe(JSON.stringify({
      requestRules: {
        minRequestUnit: "HALF_DAY",
        minDurationPerRequest: 1,
        maxDurationPerRequest: 10,
        minGapBetweenRequests: 30,
        allowPastRequests: true,
        pastLimitDays: 7,
        noticeRequiredEnabled: true,
        defaultNoticeDays: 14,
        certificateRequirementType: "FROM_DURATION",
        certificateRequiredFromDuration: 3,
        ruleBreaks: "ASK_ANYWAY",
      },
      editRules: {
        employeeCanEditOwnRequests: true,
        allowEditApprovedRequests: false,
        allowEditDuringActiveLeave: false,
        editRequiresReapproval: true,
        cancelRequiresApproval: true,
        managerCanEditTeamRequests: true,
      },
      eligibility: {
        eligibilityDelayEnabled: true,
        eligibilityDelayValue: 6,
        eligibilityDelayUnit: "MONTHS",
        eligibilityReference: "HIRE_DATE",
      },
      accrual: {
        accrualFrequency: "MONTHLY",
        accrualAmount: 2,
        accrualCap: 30,
        accrualTiming: "START_OF_PERIOD",
        accrueDuringWaitingPeriod: true,
      },
      tenureRules: { tenureRules: [] },
      version: 7,
    }));
  });

  it("sends nothing for a setting that is switched off, whatever is still typed in it", () => {
    const { requestRules, eligibility } = policyRequestOf({
      ...full,
      reqAllowPastRequests: false,
      reqNoticeRequiredEnabled: false,
      reqCertificateRequirementType: TimeOffCertificateRequirementType.Always,
      eligEnabled: false,
    });
    expect(requestRules).toMatchObject({ pastLimitDays: null, defaultNoticeDays: null, certificateRequiredFromDuration: null });
    expect(eligibility).toMatchObject({ eligibilityDelayValue: null });
  });

  it("sends long service one way: the years listed, or the steps", () => {
    const { policy, tenureRules } = policyRequestOf({
      ...full, longServiceMode: "YEARS", tenureRules: [...full.tenureRules, { yearsOfService: "10", bonusDays: "" }],
    });
    expect(policy).toMatchObject({ longServiceEveryYears: null, longServiceDays: null, longServiceMaxDays: null });
    expect(tenureRules).toEqual({ tenureRules: [{ yearsOfService: 5, bonusDays: 2 }] });
  });
});

describe("the step a setting belongs to", () => {
  const STEP_OF: Partial<Record<keyof PolicyWizardValues, string[]>> = {
    name: ["name"], description: ["name"], color: ["name"], hiddenFromEmployees: ["name"],
    unit: ["days"], paid: ["days"], paidFirstDays: ["days"], countingMode: ["days"], unlimitedQuota: ["days"], yearlyQuota: ["days"],
    headsUpAfterDays: ["days"], period: ["days"], entitlementGrantingMode: ["days"], renewalType: ["days"], renewalFixedDay: ["days"],
    renewalFixedMonth: ["days"], accrualFrequency: ["days"], accrualTiming: ["days"],
    carryoverType: ["balance"], carryoverLimit: ["balance"], carryoverExpiryType: ["balance"], carryoverExpiryValue: ["balance"],
    carryoverExpiryUnit: ["balance"], accrualCap: ["balance"], allowNegativeCarryover: ["balance"], negativeCarryoverLimit: ["balance"],
    allowNegativeBalance: ["balance"], maxNegativeBalance: ["balance"], negativeBalanceCappedByQuota: ["balance"],
    takeLaterTerm: ["balance"], takeLaterMonths: ["balance"],
    reqMinRequestUnit: ["requests"], reqMinDurationPerRequest: ["requests"], reqMaxDurationPerRequest: ["requests"],
    reqMinGapBetweenRequests: ["requests"], reqAllowPastRequests: ["requests"], reqPastLimitDays: ["requests"],
    reqNoticeRequiredEnabled: ["requests"], reqDefaultNoticeDays: ["requests"], reqCertificateRequirementType: ["requests"],
    reqCertificateRequiredFromDuration: ["requests"], reqRuleBreaks: ["requests"],
    editEmployeeCanEditOwn: ["changes"], editAllowEditApproved: ["changes"], editAllowEditDuringActiveLeave: ["changes"],
    editRequiresReapproval: ["changes"], editManagerCanEditTeam: ["changes"], editCancelNeedsApproval: ["changes"],
    eligEnabled: ["timeAtWork"], eligDelayValue: ["timeAtWork"], eligDelayUnit: ["timeAtWork"], eligReference: ["timeAtWork"],
    accrueDuringWaiting: ["timeAtWork"], firstPeriodGrant: ["timeAtWork"], longServiceMode: ["timeAtWork"],
    longServiceEveryYears: ["timeAtWork"], longServiceDays: ["timeAtWork"], longServiceMaxDays: ["timeAtWork"], tenureRules: ["timeAtWork"],
  };

  it.each(Object.keys(defaultPolicyWizardValues) as (keyof PolicyWizardValues)[])("%s", (key) => {
    const changed = { ...defaultPolicyWizardValues, [key]: "something else" };
    expect(changedSteps(defaultPolicyWizardValues, changed)).toEqual(STEP_OF[key] ?? []);
  });
});

it("tells every number and every choice of a save apart, for the words of the policy's history", () => {
  const { version: _version, tenureRules: _tenure, ...parts } = policyRequestOf(holidays);
  const names = Object.values(parts).flatMap((part) => Object.keys(part as object));
  const words = ["name", "description", "color"];
  expect([...words, ...COUNTED_SETTINGS, ...CHOSEN_SETTINGS].sort()).toEqual([...names].sort());
  expect(COUNTED_SETTINGS).toEqual(expect.arrayContaining(["yearlyQuota", "accrualCap", "takeLaterMonths"]));
  expect(CHOSEN_SETTINGS).toEqual(expect.arrayContaining(["paid", "ruleBreaks", "takeLaterTerm"]));
});
