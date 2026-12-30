export interface EmployeeTimeOffBalanceDTO {
  id: string;
  assignmentId: string;
  policyId: string;
  userId: string;
  periodStart: string;
  periodEnd: string | null;
  /** Projection of periodStart, kept for display. */
  year: number;
  openingBalance: number;
  accruedBalance: number;
  usedBalance: number;
  adjustedBalance: number;
  carriedOverBalance: number;
  /** What is left — the ledger. A pending request is not counted in it. Counts halves, e.g. 15.5. */
  currentBalance: number;
  /** What the requests nobody has answered yet reserve, apart from the balance — "Not counted yet". */
  pendingBalance: number;
  /** `currentBalance - pendingBalance`: what a new request is checked against. */
  availableBalance: number;
  /** The carried-over days still standing — what an expiry would actually take back. */
  remainingCarryover: number;
  /** How low the policy lets the balance go; null when there is no limit. */
  lowestAllowed?: number | null;
  /** They are no longer on the policy: nothing new can be asked from it. */
  ended?: boolean;
  /** It ended by a switch to another policy, and what was left went along. */
  switched?: boolean;
  createdAt: string;
  updatedAt: string;
}
