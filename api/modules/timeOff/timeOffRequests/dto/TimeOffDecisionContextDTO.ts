import type { EmployeeTimeOffBalanceDTO } from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import type { TimeOffBusyDayDTO } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import type { TimeOffBrokenRuleDTO } from "./TimeOffBrokenRuleDTO";
import type { TimeOffNoteDTO } from "./TimeOffNoteDTO";
import type { TimeOffOverlapDTO } from "./TimeOffOverlapDTO";
import type { TimeOffCancelOutcome, TimeOffRequestDTO } from "./TimeOffRequestDTO";
import type { TimeOffApprovalStepDTO, TimeOffApprovalVia, TimeOffChainDTO } from "./TimeOffApprovalStepDTO";

/**
 * What an approver needs to answer one request (`GET /time-off/requests/{id}/decision-context`).
 * Readable by the person the request waits on, for as long as it waits.
 */
export interface TimeOffDecisionContextDTO {
  request: TimeOffRequestDTO;
  requesterName: string | null;
  requesterGivenName?: string | null;
  requesterAvatarUrl?: string | null;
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
  /** The chain step by step. */
  steps: TimeOffApprovalStepDTO[];
  /** The request's leave type ("Paid Vacation"), never the policy's name. */
  leaveTypeName?: string | null;
  /** The policy counts working days. */
  workingDays?: boolean;
  /** Where the approval stands. */
  chain?: TimeOffChainDTO | null;
  /** The balances of the later periods the request runs into, in the order of its later parts. */
  laterBalances?: EmployeeTimeOffBalanceDTO[];
  /** Approving it, as it stands, takes a balance it draws on below zero. */
  shortBalance?: boolean;
  /** Every rule of the policy it goes against, as it stands now while it waits. */
  brokenRules?: TimeOffBrokenRuleDTO[];
  /** The policy's own name. */
  policyName?: string | null;
  /** The policy is private: a text that leaves the screen does not name the type. */
  privateLeave?: boolean;
  /** The policy's settings changed since it was filed, by name; the request keeps its own. Empty for the requester. */
  settingsChangedSince?: string[];
  /** The doctor's note it needs; null when it needs none. */
  note?: TimeOffNoteDTO | null;
  /** The first day of it that is not paid; null when all is, or when the reader may not see their salary. */
  unpaidFrom?: string | null;
  /** The reader may change its dates now. */
  canEdit?: boolean;
  /** What cancelling it would do for the reader; null when they may not. */
  cancel?: TimeOffCancelOutcome | null;
  /** The reader asked to cancel it and nobody has answered yet. */
  canWithdrawCancellation?: boolean;
  /** The reader may answer the ask to cancel it. */
  canAnswerCancellation?: boolean;
  /** Changed by them, the new dates can be put to the approvers. */
  canRequestApprovals?: boolean;
  /** Its days a busy time holds, for whoever decides while it waits. */
  busyDays?: TimeOffBusyDayDTO[];
}
