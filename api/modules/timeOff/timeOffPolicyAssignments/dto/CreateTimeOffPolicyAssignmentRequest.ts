import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";

export interface CreateTimeOffPolicyAssignmentRequest {
  userId: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  /** What they get for a period already running; absent is the policy's own setting. */
  firstPeriodGrant?: TimeOffGrantChoice | null;
  /** They switch from their other policies of this type, with the days left; absent keeps both. */
  switchPolicy?: boolean | null;
}
