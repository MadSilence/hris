import type { TimeOffRequestStatus } from "./TimeOffRequestStatus";
import type { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";
import type { TimeOffDayPart } from "./TimeOffDayPart";

export type TimeOffCancellationCause =
  | "EMPLOYMENT_ENDED"
  | "ASSIGNMENT_ENDED"
  | "POLICY_ARCHIVED"
  | "LEAVE_TYPE_ARCHIVED"
  | "NOTHING_LEFT"
  | "TAKEN_OVER";
import type { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";

/** What cancelling a request would do for the reader: at once, an ask to the approver, or removing leave that is over. */
export type TimeOffCancelOutcome = "AT_ONCE" | "ASK" | "REMOVE";

export interface TimeOffRequestDTO {
  id: string;
  userId: string;
  policyId: string;
  assignmentId: string;
  /** Null on a canceled or declined request whose period, opened ahead for it, is gone. */
  balanceId: string | null;
  status: TimeOffRequestStatus;
  startDate: string;
  endDate: string;
  /** The half of the first and the last day — `FULL_DAY` for a whole one; always sent. */
  startPart: TimeOffDayPart;
  endPart: TimeOffDayPart;
  /** The hours of leave taken by the hour. */
  fromHour?: number | null;
  toHour?: number | null;
  requestedAmount: number;
  /** What the amount is in. */
  unit?: `${TimeOffPolicyUnit}` | null;
  reason: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  cancellationReason: string | null;
  /** Why the system cancelled it, when nobody did; the reason is then empty. */
  cancellationCause?: TimeOffCancellationCause | null;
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
  /** A request running over several periods: each later period's balance and what it is charged; the rest is balanceId's. */
  laterParts?: { balanceId: string; amount: number }[];
  /** Ended leave an administrator removed: cancelled, with every day given back. */
  removed?: boolean;
  /** Sent back with an approval: a request changed since is refused rather than signed unread. */
  version?: number | null;
  /** One person's list only: what cancelling it would do for the reader; absent when they may not. */
  cancel?: TimeOffCancelOutcome | null;
  /** The person's first working day after the leave, by their own schedule and holidays; absent when none is near. */
  backOn?: string | null;
}
