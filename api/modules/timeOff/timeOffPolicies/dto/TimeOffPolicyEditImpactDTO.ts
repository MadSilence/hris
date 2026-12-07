/** What is already standing under the rules a policy edit would change — an edit re-prices nothing already counted. */
export interface TimeOffPolicyEditImpactDTO {
  affectedRequests: number;
  /** The subset already under way — the ones a change reaches soonest. */
  inProgressRequests: number;
  affectedPeople: number;
  samplePeople: { userId: string; firstName: string | null; lastName: string | null }[];
  /** The subset with a half day — they stand as filed if the edit switches half days off. */
  halfDayRequests: number;
}
