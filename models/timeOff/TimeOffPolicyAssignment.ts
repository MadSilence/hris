import type { TimeOffAssignmentBalance } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto/TimeOffPolicyAssignmentDTO";
import type { TimeOffPolicyAssignmentStatus } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto/TimeOffPolicyAssignmentStatus";

export interface TimeOffPolicyAssignment {
  id: string;
  policyId: string;
  userId: string;
  /**
   * Who the assignment is about, resolved by the backend for the whole list at once. Identity and
   * avatar only — an email answers to a grant, and this endpoint is not where one is handed out.
   */
  person?: { id: string; name: string; avatarUrl?: string | null } | null;
  /** Null once it ended, and for somebody whose time off the reader may not see. */
  balance?: TimeOffAssignmentBalance | null;
  status: TimeOffPolicyAssignmentStatus;
  effectiveFrom: string;
  effectiveTo: string | null;
  endedAt: string | null;
  endedBy: string | null;
  createdAt: string;
  updatedAt: string;
}