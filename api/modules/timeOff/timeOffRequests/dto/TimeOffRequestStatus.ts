export enum TimeOffRequestStatus {
  Pending = "PENDING",
  Approved = "APPROVED",
  /**
   * The employee asked to cancel an approved absence and the approver has not answered. The days
   * are still booked and still deducted: nothing moves until the answer arrives.
   */
  CancellationPending = "CANCELLATION_PENDING",
  Rejected = "REJECTED",
  Cancelled = "CANCELLED",
}

/** Leave that still stands: its days are booked, whether or not everybody has answered. */
export const LIVE_STATUSES: ReadonlySet<string> = new Set([
  TimeOffRequestStatus.Pending,
  TimeOffRequestStatus.Approved,
  TimeOffRequestStatus.CancellationPending,
]);
