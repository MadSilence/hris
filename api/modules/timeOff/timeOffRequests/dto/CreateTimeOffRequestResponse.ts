/** The created request, plus the days of a busy time that only warns and is already full. */
export interface CreateTimeOffRequestResponse {
  id: string;
  /** ISO days on which the busy time's limit was already reached. Empty in the ordinary case. */
  coverageWarningDays: string[];
}
