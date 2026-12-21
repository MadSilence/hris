import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import type { TimeOffLeftoverCarryover } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffLeftoverCarryover";

export interface CreateTimeOffPolicyAssignmentRequest {
  userId: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  /** What they get for a period already running; absent is the policy's own setting. */
  firstPeriodGrant?: TimeOffGrantChoice | null;
  /** They are moved off their other policies of this type; absent keeps both. */
  moveLeftover?: TimeOffLeftoverCarryover | null;
}
