import type { TimeOffPolicyAssignmentStatus } from "./TimeOffPolicyAssignmentStatus";

export interface TimeOffPolicyAssignmentDTO {
  id: string;
  policyId: string;
  userId: string;
  /** Who the assignment is about. Identity and avatar only — an email answers to a grant, not handed out here. */
  person?: { id: string; name: string; avatarUrl?: string | null } | null;
  status: TimeOffPolicyAssignmentStatus;
  effectiveFrom: string;
  effectiveTo: string | null;
  endedAt: string | null;
  endedBy: string | null;
  createdAt: string;
  updatedAt: string;
}
