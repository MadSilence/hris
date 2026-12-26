import type { TeamLead } from "./TeamLead";
import type { TeamStatus } from "./TeamStatus";

export interface Team {
  id: string;
  name: string;
  status: TeamStatus;
  leadId: string | null;
  /** Null while nobody leads it. */
  lead: TeamLead | null;
  memberCount: number;
  archivedAt: string | null;
  archivedByName?: string | null;
  /** The row version a save sends back, so that one over someone else's change is refused. */
  version?: number;
}
