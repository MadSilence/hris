import type { TimeOffApprovalMode, UpdateTimeOffApprovalRuleRequest } from "./TimeOffApprovalRuleDTO";
import type { UpdateTimeOffPolicyApproverRequest } from "./UpdateTimeOffPolicyApproverRequest";

export interface UpdateTimeOffPolicyApprovalSettingsRequest {
  /** Does this policy ask for approval at all? */
  approvalRequired: boolean;
  /** How a set of approvers decides. */
  approvalMode: TimeOffApprovalMode;
  /** Only for N_OF_M. */
  requiredApprovalsCount: number | null;
  approvers: UpdateTimeOffPolicyApproverRequest[];
  /** Every rule for some people, in place of the ones there are; left out, they stay. */
  rules?: UpdateTimeOffApprovalRuleRequest[];
  /** The version the page was opened with. */
  version?: number;
}
