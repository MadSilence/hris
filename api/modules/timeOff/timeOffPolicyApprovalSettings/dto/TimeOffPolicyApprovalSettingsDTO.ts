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
  /**
   * Whose holders decide a step that resolves to nobody — a leaver, an empty manager step, an approver
   * away with nobody standing in. Null: no fallback, which the settings warn about.
   */
  fallbackRoleId: string | null;
  fallbackRoleName: string | null;
  approvers: TimeOffPolicyApproverDTO[];
  /** The oldest first. */
  rules: TimeOffApprovalRuleDTO[];
}
