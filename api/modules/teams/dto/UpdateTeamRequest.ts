export interface UpdateTeamRequest {
  name?: string;
  leadId?: string | null;
  /** The version the page was opened with. */
  version?: number;
}
