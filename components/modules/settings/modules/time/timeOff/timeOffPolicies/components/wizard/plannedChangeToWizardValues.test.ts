import {
  buildUpdatePolicyRequest,
  defaultPolicyWizardValues,
  plannedChangeToWizardValues,
  type policyToWizardValues,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/wizard/policyWizardTypes";
import { partialMock } from "@/test/types";

type Sections = Required<Parameters<typeof policyToWizardValues>>;

const sections: Sections = [
  partialMock<Sections[0]>({ id: "p1", version: 4, name: "Vacation", color: "ocean", yearlyQuota: 25, unlimitedQuota: false }),
  partialMock<Sections[1]>({ noticeRequiredEnabled: true, defaultNoticeDays: 5 }),
  partialMock<Sections[2]>({}),
  partialMock<Sections[3]>({}),
  partialMock<Sections[4]>({}),
  [],
];

describe("plannedChangeToWizardValues", () => {
  it("lays the planned sections over the policy and leaves the others as they are", () => {
    const policy = buildUpdatePolicyRequest({ ...defaultPolicyWizardValues, name: "Vacation", yearlyQuota: "30" });
    expect(plannedChangeToWizardValues({ policy }, ...sections)).toMatchObject({
      yearlyQuota: "30", version: 4, reqDefaultNoticeDays: "5",
    });
  });
});
