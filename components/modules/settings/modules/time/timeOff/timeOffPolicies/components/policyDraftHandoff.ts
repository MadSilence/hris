import type { PolicyDraft } from "@/api/modules/operations/propose/draftPolicy";
import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyCountingMode,
  TimeOffPolicyEntitlementMode,
  TimeOffPolicyPeriod,
  TimeOffPolicyRenewalType,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { TimeOffEligibilityDelayUnit } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import { TimeOffCertificateRequirementType } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { draftHandoff } from "@/lib/draftHandoff";
import type { PolicyRuleId, PolicyWizardValues } from "./wizard/policyWizardTypes";

/** A policy drafted in the chat, on its way to the policy window. */
export type PolicyHandoff = { categoryId: string; policy: PolicyDraft };

const handoff = draftHandoff<PolicyHandoff>("noddo.policy.draft.", (value): value is PolicyHandoff => {
  const { categoryId, policy } = (value ?? {}) as Partial<PolicyHandoff>;
  return typeof categoryId === "string" && typeof policy?.name === "string";
});

export const takePolicyDraft = handoff.take;

/** The address that opens the policy window filled in; it has no other door for a draft. */
export const policyDraftHref = (draft: PolicyHandoff): string =>
  `/settings/time/leave-type?category=${encodeURIComponent(draft.categoryId)}&draft=${encodeURIComponent(handoff.save(draft))}`;

const text = (n: number | null) => (n === null ? "" : String(n));

/** What the window starts with: only what the draft says, so everything unsaid keeps the window's own defaults. */
export const policyValuesOf = (draft: PolicyDraft): Partial<PolicyWizardValues> => {
  const { carryOver, yearStart } = draft;
  const rules: [PolicyRuleId, boolean][] = [
    ["advance", draft.noticeDays !== 0],
    ["belowZero", draft.belowZeroDays !== null],
    ["note", draft.noteFromDay !== null],
    ["paidFirst", draft.paidFirstDays !== null],
  ];
  return {
    rules: rules.filter(([, on]) => on).map(([rule]) => rule),
    name: draft.name,
    description: draft.description ?? "",
    paid: draft.paid,
    // Why somebody is ill is nobody's business but theirs, their manager's and HR's.
    ...(draft.category === LeaveTypeCategory.Sick && { hiddenFromEmployees: true }),
    unlimitedQuota: draft.days === null,
    yearlyQuota: text(draft.days),
    period: draft.per as TimeOffPolicyPeriod,
    countingMode: draft.counting as TimeOffPolicyCountingMode,
    entitlementGrantingMode: draft.given === "MONTHLY" ? TimeOffPolicyEntitlementMode.Accrued : TimeOffPolicyEntitlementMode.Upfront,
    ...(draft.fromStartDate && { renewalType: TimeOffPolicyRenewalType.Anniversary }),
    ...(yearStart && { renewalFixedDay: String(yearStart.day), renewalFixedMonth: String(yearStart.month) }),
    ...(carryOver && {
      carryoverType: carryOver.days === null ? TimeOffPolicyCarryoverType.Unlimited : TimeOffPolicyCarryoverType.Limited,
      carryoverLimit: text(carryOver.days),
      ...(carryOver.months !== null && {
        carryoverExpiryType: TimeOffPolicyCarryoverExpiryType.AfterPeriod,
        carryoverExpiryValue: String(carryOver.months),
        carryoverExpiryUnit: TimeOffPolicyCarryoverExpiryUnit.Months,
      }),
    }),
    ...(draft.waitMonths !== null && {
      eligEnabled: true,
      eligDelayValue: String(draft.waitMonths),
      eligDelayUnit: TimeOffEligibilityDelayUnit.Months,
    }),
    ...(draft.noticeDays !== null && {
      reqNoticeRequiredEnabled: draft.noticeDays > 0,
      reqDefaultNoticeDays: draft.noticeDays > 0 ? String(draft.noticeDays) : "",
    }),
    ...(draft.noteFromDay !== null && {
      reqCertificateRequirementType:
        draft.noteFromDay === 0 ? TimeOffCertificateRequirementType.Always : TimeOffCertificateRequirementType.FromDuration,
      reqCertificateRequiredFromDuration: draft.noteFromDay === 0 ? "" : String(draft.noteFromDay),
    }),
    ...(draft.paidFirstDays !== null && { paidFirstDays: String(draft.paidFirstDays) }),
    ...(draft.belowZeroDays !== null && {
      allowNegativeBalance: true,
      maxNegativeBalance: String(draft.belowZeroDays),
      allowNegativeCarryover: true,
    }),
  };
};
