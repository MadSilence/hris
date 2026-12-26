export type DepartmentStatus = "ACTIVE" | "ARCHIVED";

export interface DepartmentLeadDTO {
  id: string;
  firstName: string | null;
  lastName: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  avatarUrl: string | null;
}

export interface DepartmentDTO {
  id: string;
  companyId?: string;
  name: string;
  status: DepartmentStatus;
  parentId: string | null;
  leadUserId: string | null;
  membersCount: number;
  /** Sent back with a save; the backend refuses one over a newer row. */
  version?: number;
}
