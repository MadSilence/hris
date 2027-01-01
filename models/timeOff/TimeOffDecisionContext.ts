import type { TimeOffBusyDayDTO } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import type { EmployeeTimeOffBalance } from "./EmployeeTimeOffBalance";
import type { TimeOffCancelOutcome } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestDTO";
import type { TimeOffBrokenRuleDTO } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffBrokenRuleDTO";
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
  /** What the requester goes by, for a sentence about them. */
  requesterGivenName?: string | null;
  requesterAvatarUrl?: string | null;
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
  /** The balances of the later periods the request runs into, in the order of `request.laterParts`. */
  laterBalances?: EmployeeTimeOffBalance[];
  /**
   * Approving it, as it stands, takes a balance it draws on lower than the policy lets it go. Among `brokenRules` too.
   */
  shortBalance: boolean;
  /**
   * Every rule of the policy it goes against: any of them makes Approve an "Approve anyway". Of a request that waits as
   * things stand now, of an answered one as it was answered.
   */
  brokenRules: TimeOffBrokenRuleDTO[];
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
  canEdit: boolean;
  /** What cancelling it would do for the reader; null when they may not. */
  cancel: TimeOffCancelOutcome | null;
  /** The reader asked to cancel it and nobody has answered yet. */
  canWithdrawCancellation: boolean;
  /** The reader may answer the ask to cancel it. */
  canAnswerCancellation: boolean;
  /** Changed by them, the new dates can be put to the approvers: asked for, never automatic. */
  canRequestApprovals?: boolean;
  /** Its days a busy time holds, for whoever decides while it waits. */
  busyDays?: TimeOffBusyDayDTO[];
}
