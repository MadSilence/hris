import {
  buildApprovalRequest,
  buildUpdatePolicyRequest,
  defaultPolicyWizardValues,
  plannedChangeToWizardValues,
  policyToWizardValues,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/wizard/policyWizardTypes";
import { TimeOffPolicyApproverType } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import { partialMock } from "@/test/types";

type Sections = Required<Parameters<typeof policyToWizardValues>>;

const sections = (configured: boolean): Sections => [
  partialMock<Sections[0]>({ id: "p1", version: 4, name: "Vacation", color: "ocean", yearlyQuota: 25, unlimitedQuota: false }),
  partialMock<Sections[1]>({ noticeRequiredEnabled: true, defaultNoticeDays: 5 }),
  partialMock<Sections[2]>({}),
  partialMock<Sections[3]>({
    configured, approvalRequired: configured, approvalMode: "ALL", requiredApprovalsCount: null,
    fallbackRoleId: configured ? "admin" : null, fallbackRoleName: configured ? "Admin" : null, approvers: [],
  }),
  partialMock<Sections[4]>({}),
  partialMock<Sections[5]>({}),
  [],
  [],
];
const core = buildUpdatePolicyRequest({ ...defaultPolicyWizardValues, name: "Vacation", yearlyQuota: "30" });

describe("plannedChangeToWizardValues", () => {
  it("lays the planned sections over the policy and leaves the others as they are", () => {
    const values = plannedChangeToWizardValues({ policy: core }, ...sections(true));
    expect(values).toMatchObject({ yearlyQuota: "30", version: 4, reqDefaultNoticeDays: "5", apprFallbackRoleName: "Admin" });
  });

  it("gives back the approval chain it was planned with, unchanged", () => {
    const approval = buildApprovalRequest({
      ...defaultPolicyWizardValues,
      apprRequiresApproval: true,
      apprMode: "SEQUENTIAL",
      apprApprovers: [{ type: TimeOffPolicyApproverType.SpecificUser, user: { id: "u1" } }],
    });
    const values = plannedChangeToWizardValues({ policy: core, approval }, ...sections(false));
    expect(buildApprovalRequest(values)).toEqual(approval);
  });
});
