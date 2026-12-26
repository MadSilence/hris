export interface UpdateTeamRequest {
  name?: string;
  leadId?: string | null;
  /** The version the dialog was opened with. */
  version?: number;
}
