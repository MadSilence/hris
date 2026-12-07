/** The created request, plus the days a WARN coverage cap let through but found already thin. */
export interface CreateTimeOffRequestResponse {
  id: string;
  /** ISO days on which the coverage cap was already reached. Empty in the ordinary case. */
  coverageWarningDays: string[];
}
