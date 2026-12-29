import { render } from "@testing-library/react";
import { useTranslations } from "next-intl";
import type { PolicyDraft } from "@/api/modules/operations/propose/draftPolicy";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { buildUpdatePolicyRequest, defaultPolicyWizardValues, POLICY_STEPS, validatePolicyStep } from "./wizard/policyWizardTypes";
import { policyDraftHref, policyValuesOf, takePolicyDraft } from "./policyDraftHandoff";

const draft = (over: Partial<PolicyDraft> = {}): PolicyDraft => ({
  name: "Annual leave", description: null, category: LeaveTypeCategory.Vacation, days: 20, per: "YEAR", counting: "WORKING_DAYS", given: "AT_ONCE",
  fromStartDate: false, yearStart: null, carryOver: null, waitMonths: null, noticeDays: null, noteFromDay: null, paid: true, paidFirstDays: null,
  belowZeroDays: null, ...over,
});
const full = draft({
  given: "MONTHLY", yearStart: { day: 1, month: 4 }, carryOver: { days: 5, months: 3 }, waitMonths: 6, noticeDays: 7, noteFromDay: 3,
  paidFirstDays: 14, belowZeroDays: 2,
});

describe("a drafted policy on its way to the window", () => {
  it("is taken once, by the address it was left under", () => {
    const href = policyDraftHref({ categoryId: "vac", policy: draft() });
    const params = new URLSearchParams(href.split("?")[1]);
    expect(params.get("category")).toBe("vac");
    expect(takePolicyDraft(params.get("draft")!)?.policy.name).toBe("Annual leave");
    expect(sessionStorage).toHaveLength(0);
    expect(takePolicyDraft("another")).toBeNull();
  });

  it("fills in what was said and leaves the rest as in any new policy", () => {
    expect({ ...defaultPolicyWizardValues, ...policyValuesOf(draft()) }).toEqual({ ...defaultPolicyWizardValues, name: "Annual leave", yearlyQuota: "20" });
    expect(policyValuesOf(full)).toMatchObject({
      rules: ["advance", "belowZero", "note", "paidFirst"], entitlementGrantingMode: "ACCRUED", renewalFixedDay: "1", renewalFixedMonth: "4",
      carryoverType: "LIMITED", carryoverLimit: "5", carryoverExpiryType: "AFTER_PERIOD", carryoverExpiryValue: "3", eligEnabled: true, eligDelayValue: "6",
      reqDefaultNoticeDays: "7", reqCertificateRequiredFromDuration: "3", paidFirstDays: "14", maxNegativeBalance: "2",
    });
    expect(policyValuesOf(draft({ noticeDays: 0 }))).toMatchObject({ rules: [], reqNoticeRequiredEnabled: false });
    expect(policyValuesOf(draft({ days: null }))).toMatchObject({ unlimitedQuota: true, yearlyQuota: "" });
    expect(policyValuesOf(draft({ category: LeaveTypeCategory.Sick }))).toMatchObject({ hiddenFromEmployees: true });
  });

  it("is a policy the window can save as it stands", () => {
    const problems: (string | null)[] = [];
    const Check = () => {
      const t = useTranslations("timeOff");
      for (const one of [draft(), full, draft({ days: null })]) {
        const values = { ...defaultPolicyWizardValues, ...policyValuesOf(one) };
        problems.push(...POLICY_STEPS.map((step) => validatePolicyStep(step, values, t)));
      }
      return null;
    };
    render(<Check />);
    expect(problems.filter(Boolean)).toEqual([]);
    expect(buildUpdatePolicyRequest({ ...defaultPolicyWizardValues, ...policyValuesOf(full) })).toMatchObject({ yearlyQuota: 20, carryoverLimit: 5, paidFirstDays: 14 });
  });
});
