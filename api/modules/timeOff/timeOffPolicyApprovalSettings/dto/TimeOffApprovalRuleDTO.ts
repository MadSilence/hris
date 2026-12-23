import type { Segment } from "@/models/segment/Segment";
import type { TimeOffPolicyApproverDTO } from "./TimeOffPolicyApproverDTO";
import type { UpdateTimeOffPolicyApproverRequest } from "./UpdateTimeOffPolicyApproverRequest";

/** How a set of approvers decides. */
export type TimeOffApprovalMode = "SEQUENTIAL" | "ALL" | "N_OF_M";

/** Its own way to approve, for some of the policy's people: picked ones or the ones who match, never both. */
interface TimeOffApprovalRuleBase {
  name: string;
  people: string[] | null;
  conditions: Segment | null;
  approvalRequired: boolean;
  approvalMode: TimeOffApprovalMode;
  /** Only for N_OF_M. */
  requiredApprovalsCount: number | null;
}

export interface TimeOffApprovalRuleDTO extends TimeOffApprovalRuleBase {
  id: string;
  approvers: TimeOffPolicyApproverDTO[];
}

export interface UpdateTimeOffApprovalRuleRequest extends TimeOffApprovalRuleBase {
  /** Null for a new one. */
  id: string | null;
  approvers: UpdateTimeOffPolicyApproverRequest[];
}
