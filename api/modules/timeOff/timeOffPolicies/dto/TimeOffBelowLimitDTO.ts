/** The waiting requests whose approval takes a balance lower than the policy allows. */
export interface TimeOffBelowLimitDTO {
  /** How low the policy lets a balance go, zero or negative; null when there is no limit. */
  limit: number | null;
  count: number;
  /** How many of them the reader may open. */
  shown: number;
}
