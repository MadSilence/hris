import type { TimeOffApprovalMode, UpdateTimeOffApprovalRuleRequest } from "./TimeOffApprovalRuleDTO";
import type { UpdateTimeOffPolicyApproverRequest } from "./UpdateTimeOffPolicyApproverRequest";

export interface UpdateTimeOffPolicyApprovalSettingsRequest {
  /** Does this policy ask for approval at all? */
  approvalRequired: boolean;
  /** How a set of approvers decides. */
  approvalMode: TimeOffApprovalMode;
  /** Only for N_OF_M. */
  requiredApprovalsCount: number | null;
  /** The fallback role. With it null, `noFallbackRole: true` says "none"; neither leaves it as it is. */
  fallbackRoleId: string | null;
  noFallbackRole?: boolean;
  approvers: UpdateTimeOffPolicyApproverRequest[];
  /** Every rule for some people, in place of the ones there are; left out, they stay. */
  rules?: UpdateTimeOffApprovalRuleRequest[];
}
