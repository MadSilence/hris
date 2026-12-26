export interface CreateTeamRequest {
  name: string;
  leadId?: string | null;
  /** Who is in it from the start; the lead only when named here too. */
  memberIds?: string[];
}
