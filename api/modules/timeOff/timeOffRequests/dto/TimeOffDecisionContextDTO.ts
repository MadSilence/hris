import type { EmployeeTimeOffBalanceDTO } from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import type { TimeOffOverlapDTO } from "./TimeOffOverlapDTO";
import type { TimeOffRequestDTO } from "./TimeOffRequestDTO";
import type { TimeOffApprovalStepDTO, TimeOffApprovalVia, TimeOffChainDTO } from "./TimeOffApprovalStepDTO";

/**
 * What an approver needs to answer one request (`GET /time-off/requests/{id}/decision-context`,
 * WALK_QUESTIONS § 7). Readable by the person the request waits on, for as long as it waits.
 */
export interface TimeOffDecisionContextDTO {
  request: TimeOffRequestDTO;
  requesterName: string | null;
  balance: EmployeeTimeOffBalanceDTO | null;
  otherLeave: TimeOffRequestDTO[];
  peersAway: TimeOffOverlapDTO[];
  awaitingYou: boolean;
  /** How it reaches the reader, when it does: their own step, as a delegate, or as the fallback. */
  answeringAs: TimeOffApprovalVia | null;
  /** Under a delegation, the approver the reader would answer for ("for Anna"). */
  answeringOnBehalfOfName: string | null;
  /** The reader may decide over the chain (Approve Anyway), and the request is pending. */
  canDecideAnyway: boolean;
  /** The chain step by step. Empty for the requester, who is not shown who approves their leave. */
  steps: TimeOffApprovalStepDTO[];
  /** The request's leave type ("Paid Vacation"), never the policy's name. */
  leaveTypeName?: string | null;
  /** The policy counts working days. */
  workingDays?: boolean;
  /** Where the approval stands (AQ-04). */
  chain?: TimeOffChainDTO | null;
  /**
   * Cancelling it goes to the approver rather than taking effect at once: the reader's own approved leave, on a policy
   * whose edit rules ask for re-approval.
   */
  cancelNeedsApproval?: boolean;
  /** Across the period boundary: the next period's balance, which holds the request's second part. */
  nextBalance?: EmployeeTimeOffBalanceDTO | null;
  /** Approving it, as it stands, takes a balance it draws on below zero (WALK_QUESTIONS § 66). */
  shortBalance?: boolean;
}
