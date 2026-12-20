import { useQuery } from "@tanstack/react-query";
import { getTimeOffAssignmentImpactQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPolicyAssignmentsService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/services/timeOffPolicyAssignmentsService";

type Params = {
  policyId: string | null;
  userIds: string[];
  /** The day it would start — what the choices for a running period are worked out from. */
  effectiveFrom?: string | null;
};

/**
 * The warning before assigning: who has no approver the chain can resolve to, and who has no hire date
 * for an anniversary policy to anchor on, and what each choice gives for a period already running. Idle until a policy is picked.
 */
export const useTimeOffAssignmentImpact = ({ policyId, userIds, effectiveFrom }: Params) => {
  return useQuery({
    queryKey: getTimeOffAssignmentImpactQueryKey(policyId ?? "", userIds, effectiveFrom),
    queryFn: () =>
      timeOffPolicyAssignmentsService.impact(policyId as string, userIds, effectiveFrom),
    enabled: Boolean(policyId) && userIds.length > 0,
    // Another date or person keeps the last answer on screen until the new one comes.
    placeholderData: (previous, query) => (query?.queryKey[2] === policyId ? previous : undefined),
    staleTime: 60 * 1000,
  });
};
