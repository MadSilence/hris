/** One change to the balances several people have on a policy. */
export interface AdjustPolicyBalancesRequest {
  userIds: string[];
  /** Added to each balance; below zero it is taken. */
  adjustmentAmount: number;
  reason: string;
  effectiveDate: string;
}

/** `skippedUserIds`: the people with no balance on that day. */
export interface AdjustPolicyBalancesResponse {
  adjusted: number;
  skippedUserIds: string[];
}
