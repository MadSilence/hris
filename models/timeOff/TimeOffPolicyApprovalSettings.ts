import type { TimeOffApprovalMode, TimeOffApprovalRuleDTO } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import type { TimeOffPolicyApprover } from "./TimeOffPolicyApprover";

export interface TimeOffPolicyApprovalSettings {
  policyId: string;
  /** `false` when nobody has configured approval for this policy yet. */
  configured: boolean;
  approvalRequired: boolean;
  /** How a set of approvers decides. */
  approvalMode: TimeOffApprovalMode;
  /** Only for N_OF_M. */
  requiredApprovalsCount: number | null;
  approvers: TimeOffPolicyApprover[];
  /** The oldest first. */
  rules: TimeOffApprovalRuleDTO[];
  version: number;
}
