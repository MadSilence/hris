import type { TimeOffPolicyAssignmentStatus } from "./TimeOffPolicyAssignmentStatus";

export interface TimeOffAssignmentBalance {
  /** Null with no limit. */
  left: number | null;
  used: number | null;
  /** The first day the person can use the policy, while they still wait for it. */
  waitsUntil: string | null;
  /** How low the policy lets the balance go; null when there is no limit. */
  lowestAllowed?: number | null;
}

export interface TimeOffPolicyAssignmentDTO {
  id: string;
  policyId: string;
  userId: string;
  /** Who the assignment is about. Identity and avatar only — an email answers to a grant, not handed out here. */
  person?: { id: string; name: string | null; avatarUrl?: string | null } | null;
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
