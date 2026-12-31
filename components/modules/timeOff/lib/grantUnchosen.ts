import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { TimeOffAssignmentImpactDTO } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";

/**
 * What happens while nobody chooses: whoever already has a policy of the type gets the share for the time left, everybody
 * else what the policy says. Null when that is not one thing for all of them.
 */
export const grantUnchosen = (impact: TimeOffAssignmentImpactDTO, policyChoice: TimeOffGrantChoice): TimeOffGrantChoice | null => {
  if (!impact.sameType || policyChoice === "PRORATED") return policyChoice;
  return impact.sameType.people >= impact.selected ? "PRORATED" : null;
};
