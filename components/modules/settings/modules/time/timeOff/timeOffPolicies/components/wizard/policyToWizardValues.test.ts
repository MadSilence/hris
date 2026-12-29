import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyRenewalType,
  TimeOffPolicyStatus,
  type TimeOffPolicyDTO,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  TimeOffCertificateRequirementType,
  TimeOffRequestUnit,
  TimeOffRuleBreaks,
} from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { TimeOffAccrualFrequency, TimeOffAccrualTiming } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import { TimeOffEligibilityDelayUnit, TimeOffEligibilityReference } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import { timeOffPolicyDto } from "@/test/fixtures/timeOffPolicy";
import { defaultPolicyWizardValues, policyToWizardValues } from "./policyWizardTypes";

const policyId = "policy-id";
const requestRules = {
  policyId,
  minRequestUnit: TimeOffRequestUnit.FullDay,
  minDurationPerRequest: null,
  maxDurationPerRequest: 10,
  minGapBetweenRequests: 0,
  allowPastRequests: true,
  pastLimitDays: 7,
  noticeRequiredEnabled: false,
  defaultNoticeDays: null,
  certificateRequirementType: TimeOffCertificateRequirementType.Always,
  certificateRequiredFromDuration: null,
  ruleBreaks: TimeOffRuleBreaks.Stop,
};
const editRules = {
  policyId,
  employeeCanEditOwnRequests: false,
  allowEditApprovedRequests: true,
  allowEditDuringActiveLeave: true,
  editRequiresReapproval: false,
  cancelRequiresApproval: false,
  managerCanEditTeamRequests: false,
};
const eligibility = {
  policyId,
  eligibilityDelayEnabled: true,
  eligibilityDelayValue: 6,
  eligibilityDelayUnit: TimeOffEligibilityDelayUnit.Days,
  eligibilityReference: TimeOffEligibilityReference.ProbationEnd,
};
const accrual = {
  policyId,
  accrualFrequency: TimeOffAccrualFrequency.Quarterly,
  accrualAmount: 2.5,
  accrualCap: 30,
  accrualTiming: TimeOffAccrualTiming.EndOfPeriod,
  accrueDuringWaitingPeriod: false,
};
const read = (policy: Partial<TimeOffPolicyDTO>, tenureRules = [{ id: "t1", policyId, yearsOfService: 5, bonusDays: 1.5 }]) =>
  policyToWizardValues({
    policy: timeOffPolicyDto(policy), requestRules, editRules, eligibility, accrual, tenureRules: { tenureRules },
  });

describe("a stored policy in the window", () => {
  it("fills in every setting and the rules they amount to", () => {
    expect(read({
      version: 3,
      description: "For everyone",
      color: "gray",
      firstPeriodGrant: "NEXT_PERIOD",
      paidFirstDays: 14,
      headsUpAfterDays: 20,
      longServiceEveryYears: 2,
      longServiceDays: 1,
      longServiceMaxDays: 5,
      renewalFixedDay: 6,
      renewalFixedMonth: 4,
      carryoverType: TimeOffPolicyCarryoverType.Limited,
      carryoverLimit: 5,
      carryoverExpiryType: TimeOffPolicyCarryoverExpiryType.AfterPeriod,
      carryoverExpiryValue: 1,
      carryoverExpiryUnit: TimeOffPolicyCarryoverExpiryUnit.Years,
      allowNegativeCarryover: true,
      negativeCarryoverLimit: 2,
      allowNegativeBalance: true,
      maxNegativeBalance: 4.5,
      negativeBalanceCappedByQuota: true,
      forHolidays: true,
      takeLaterTerm: "LAW",
      takeLaterMonths: 9,
      takeLaterLaw: { months: 6, countryCode: "PL", others: false },
    })).toEqual({
      rules: ["balanceLimit", "belowZero", "past", "longest", "gap", "note", "headsUp", "paidFirst", "longService"],
      version: 3,
      longServiceMode: "YEARS",
      name: "Vacation",
      description: "For everyone",
      color: defaultPolicyWizardValues.color,
      unit: "DAYS",
      paid: true,
      hiddenFromEmployees: false,
      unlimitedQuota: false,
      yearlyQuota: "20",
      entitlementGrantingMode: "UPFRONT",
      renewalType: "YEARLY_FIXED_DATE",
      renewalFixedDay: "6",
      renewalFixedMonth: "4",
      firstPeriodGrant: "NEXT_PERIOD",
      period: "YEAR",
      paidFirstDays: "14",
      headsUpAfterDays: "20",
      longServiceEveryYears: "2",
      longServiceDays: "1",
      longServiceMaxDays: "5",
      forHolidays: true,
      takeLaterTerm: "LAW",
      takeLaterMonths: "9",
      takeLaterLaw: { months: 6, countryCode: "PL", others: false },
      grantingModeLocked: true,
      carryoverType: "LIMITED",
      carryoverLimit: "5",
      carryoverExpiryType: "AFTER_PERIOD",
      carryoverExpiryValue: "1",
      carryoverExpiryUnit: "YEARS",
      allowNegativeCarryover: true,
      negativeCarryoverLimit: "2",
      allowNegativeBalance: true,
      maxNegativeBalance: "4.5",
      negativeBalanceCappedByQuota: true,
      countingMode: "WORKING_DAYS",
      reqMinRequestUnit: "FULL_DAY",
      reqMinDurationPerRequest: "",
      reqMaxDurationPerRequest: "10",
      reqMinGapBetweenRequests: "0",
      reqAllowPastRequests: true,
      reqPastLimitDays: "7",
      reqNoticeRequiredEnabled: false,
      reqDefaultNoticeDays: "",
      reqCertificateRequirementType: "ALWAYS",
      reqCertificateRequiredFromDuration: "",
      reqRuleBreaks: TimeOffRuleBreaks.Stop,
      eligEnabled: true,
      eligDelayValue: "6",
      eligDelayUnit: "DAYS",
      eligReference: "PROBATION_END",
      accrualFrequency: "QUARTERLY",
      accrualAmount: "2.5",
      accrualCap: "30",
      accrualTiming: TimeOffAccrualTiming.EndOfPeriod,
      accrueDuringWaiting: false,
      tenureRules: [{ yearsOfService: "5", bonusDays: "1.5" }],
      editEmployeeCanEditOwn: false,
      editAllowEditApproved: true,
      editAllowEditDuringActiveLeave: true,
      editRequiresReapproval: false,
      editManagerCanEditTeam: false,
      editCancelNeedsApproval: false,
    });
  });

  it("starts what a policy leaves empty as a new policy would", () => {
    expect(read({
      unlimitedQuota: true, yearlyQuota: 20, renewalType: TimeOffPolicyRenewalType.Anniversary, renewalFixedDay: null, renewalFixedMonth: null,
    }, [])).toMatchObject({
      longServiceMode: "STEPS", description: "", yearlyQuota: "", renewalFixedDay: "1", renewalFixedMonth: "1",
      firstPeriodGrant: "WHOLE_PERIOD", carryoverExpiryUnit: "MONTHS", forHolidays: false, takeLaterTerm: "NO_LIMIT", takeLaterLaw: null,
    });
  });

  it("limits nothing when the law named no longer gives a time", () => {
    expect(read({ takeLaterTerm: "LAW", takeLaterLaw: null }).takeLaterTerm).toBe("NO_LIMIT");
  });

  it("settles the way days are given once people may hold them", () => {
    expect(read({ status: TimeOffPolicyStatus.Draft }).grantingModeLocked).toBe(false);
    expect(read({ status: TimeOffPolicyStatus.Draft, restored: true }).grantingModeLocked).toBe(true);
  });
});
