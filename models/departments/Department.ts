import type { DepartmentStatus } from "./DepartmentStatus";

export interface Department {
  id: string;
  name: string;
  parentId: string | null;
  status: DepartmentStatus;
  leadId: string | null;
  memberCount: number;
  archivedAt: string | null;
  archivedByName?: string | null;
  /** The row version a save sends back, so that one over someone else's change is refused. */
  version?: number;
}
