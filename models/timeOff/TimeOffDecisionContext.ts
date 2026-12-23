import type { EmployeeTimeOffBalance } from "./EmployeeTimeOffBalance";
import type { TimeOffNoteDTO } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffNoteDTO";
import type { TimeOffRequest } from "./TimeOffRequest";
import type { TimeOffOverlapDTO } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffOverlapDTO";
import type {
  TimeOffApprovalStepDTO,
  TimeOffApprovalVia,
  TimeOffChainDTO,
} from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffApprovalStepDTO";

/**
 * Everything one decision on leave needs, on one screen: the request, the balance it draws on, the
 * requester's leave around it, and who else is away over the same days. `awaitingYou` is whether the
 * reader is the one it waits on — the screen offers Approve and Reject only then.
 */
export interface TimeOffDecisionContext {
  request: TimeOffRequest;
  requesterName: string | null;
  balance: EmployeeTimeOffBalance | null;
  otherLeave: TimeOffRequest[];
  peersAway: TimeOffOverlapDTO[];
  awaitingYou: boolean;
  answeringAs: TimeOffApprovalVia | null;
  answeringOnBehalfOfName: string | null;
  canDecideAnyway: boolean;
  steps: TimeOffApprovalStepDTO[];
  /** The request's leave type ("Vacation"), never the policy's name — Home writes "3 days of vacation". */
  leaveTypeName?: string | null;
  /** The policy counts working days: "3 working days". */
  workingDays?: boolean;
  /** Where the approval stands: the requester's count and names, how an approver's steps are drawn. */
  chain: TimeOffChainDTO | null;
  /** Cancelling it goes to the approver ("Ask to cancel") rather than taking effect at once ("Cancel time off"). */
  cancelNeedsApproval: boolean;
  /** The balances of the later periods the request runs into, in the order of `request.laterParts`. */
  laterBalances?: EmployeeTimeOffBalance[];
  /**
   * Approving it, as it stands, takes a balance it draws on below zero: a quick Approve reads "Approve anyway" beside
   * a warning. The request's window draws its own rows from the balances.
   */
  shortBalance: boolean;
  /** The policy is private: a text that leaves the screen does not name the type. */
  privateLeave?: boolean;
  /** The policy's settings changed since it was filed, by name; the request keeps its own. Empty for the requester. */
  settingsChangedSince?: string[];
  /** The doctor's note it needs; null when it needs none. */
  note?: TimeOffNoteDTO | null;
  /** The first day of it that is not paid; null when all is, or when the reader may not see their salary. */
  unpaidFrom?: string | null;
  /** The reader is an administrator who may change the dates of this agreed leave. */
  canEditApproved?: boolean;
  /** Changed by them, the new dates can be put to the approvers: asked for, never automatic. */
  canRequestApprovals?: boolean;
}
