export type TeamStatus = "ACTIVE" | "ARCHIVED";

export interface TeamLeadDTO {
  id: string;
  firstName: string | null;
  lastName: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  avatarUrl: string | null;
}

export interface TeamDTO {
  id: string;
  companyId?: string;
  name: string;
  status: TeamStatus;
  leadUserId: string | null;
  lead?: TeamLeadDTO | null;
  membersCount: number;
  archivedAt?: string | null;
  archivedByName?: string | null;
  /** Sent back with a save; the backend refuses one over a newer row. */
  version?: number;
}
