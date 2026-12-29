import type { TimeOffPolicySettingsDTO } from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  buildUpdatePolicyRequest,
  defaultPolicyWizardValues,
  plannedChangeToWizardValues,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/wizard/policyWizardTypes";
import { timeOffPolicyDto } from "@/test/fixtures/timeOffPolicy";
import { partialMock } from "@/test/types";

const stored = partialMock<TimeOffPolicySettingsDTO>({
  policy: timeOffPolicyDto({ version: 4, color: "ocean", yearlyQuota: 25, takeLaterTerm: "OWN", takeLaterMonths: 9 }),
  requestRules: partialMock<TimeOffPolicySettingsDTO["requestRules"]>({ noticeRequiredEnabled: true, defaultNoticeDays: 5 }),
  editRules: partialMock<TimeOffPolicySettingsDTO["editRules"]>({}),
  eligibility: partialMock<TimeOffPolicySettingsDTO["eligibility"]>({}),
  accrual: partialMock<TimeOffPolicySettingsDTO["accrual"]>({}),
  tenureRules: { tenureRules: [{ yearsOfService: 5, bonusDays: 2 }] },
});
const policy = buildUpdatePolicyRequest({ ...defaultPolicyWizardValues, name: "Vacation", yearlyQuota: "30" });

describe("plannedChangeToWizardValues", () => {
  it("lays the planned sections over the policy and leaves the others as they are", () => {
    expect(plannedChangeToWizardValues({ policy }, stored)).toMatchObject({
      yearlyQuota: "30", version: 4, reqDefaultNoticeDays: "5", takeLaterTerm: "OWN", takeLaterMonths: "9",
      tenureRules: [{ yearsOfService: "5", bonusDays: "2" }],
    });
  });

  it("takes the years of service the change lists in place of the stored ones", () => {
    const change = { policy: { ...policy, color: null }, tenureRules: { tenureRules: [] } };
    expect(plannedChangeToWizardValues(change, stored)).toMatchObject({ color: "ocean", longServiceMode: "STEPS", tenureRules: [] });
  });
});
