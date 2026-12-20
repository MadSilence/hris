import type { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestStatus";
import type { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import type { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";

export interface TimeOffRequest {
  id: string;
  userId: string;
  policyId: string;
  assignmentId: string;
  balanceId: string;
  status: TimeOffRequestStatus;
  startDate: string;
  endDate: string;
  /** The half of the first and the last day — `FULL_DAY` for a whole one; always sent. */
  startPart: TimeOffDayPart;
  endPart: TimeOffDayPart;
  requestedAmount: number;
  reason: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  cancellationReason: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  rejectedAt: string | null;
  rejectedBy: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  /** Approved or rejected by an administrator over the chain (Approve Anyway / Reject Anyway). */
  decidedAnyway?: boolean;
  /** "Awaiting me" only: the approver this request reaches the reader for, as their delegate ("for Anna"). */
  awaitingOnBehalfOfUserId?: string | null;
  awaitingOnBehalfOfName?: string | null;
  /** The policy's counting method — WORKING_DAYS reads "5 working days", CALENDAR_DAYS "5 days". */
  countingMode?: TimeOffPolicyCountingMode | null;
  /** A request across the period boundary: the next period's balance and what it is charged; the rest is balanceId's. */
  nextBalanceId?: string | null;
  nextPeriodAmount?: number | null;
  /** Ended leave an administrator removed: cancelled, with every day given back. */
  removed?: boolean;
  /** Sent back with an approval: a request changed since is refused rather than signed unread. */
  version?: number | null;
}