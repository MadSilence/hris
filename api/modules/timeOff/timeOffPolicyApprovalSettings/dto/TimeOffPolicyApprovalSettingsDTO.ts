import type { TimeOffApprovalMode, TimeOffApprovalRuleDTO } from "./TimeOffApprovalRuleDTO";
import type { TimeOffPolicyApproverDTO } from "./TimeOffPolicyApproverDTO";

export interface TimeOffPolicyApprovalSettingsDTO {
  policyId: string;
  /** Whether a settings row exists: `false` (never configured) is not "configured with no approvers". */
  configured: boolean;
  /** Does this policy ask for approval at all? */
  approvalRequired: boolean;
  /** How a set of approvers decides. */
  approvalMode: TimeOffApprovalMode;
  /** Only for N_OF_M. */
  requiredApprovalsCount: number | null;
  approvers: TimeOffPolicyApproverDTO[];
  /** The oldest first. */
  rules: TimeOffApprovalRuleDTO[];
  version: number;
}
