import { useCallback } from "react";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { getTimeOffAssignmentImpactQueryKey } from "@/components/modules/timeOff/utils";
import { timeOffPolicyAssignmentsService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/services/timeOffPolicyAssignmentsService";

type Params = {
  policyId: string | null;
  userIds: string[];
  /** The day it would start — what the choices for a running period are worked out from. */
  effectiveFrom?: string | null;
};

const impactQuery = ({ policyId, userIds, effectiveFrom }: Params) =>
  queryOptions({
    queryKey: getTimeOffAssignmentImpactQueryKey(policyId ?? "", userIds, effectiveFrom),
    queryFn: () => timeOffPolicyAssignmentsService.impact(policyId as string, userIds, effectiveFrom),
    staleTime: 60 * 1000,
  });

/** Asks for the answer to these exact choices: what is on the screen may still be about the date before. */
export const useAskTimeOffAssignmentImpact = () => {
  const queryClient = useQueryClient();
  return useCallback((params: Params) => queryClient.fetchQuery(impactQuery(params)), [queryClient]);
};

/**
 * The warning before assigning: who has no approver the chain can resolve to, and who has no hire date
 * for an anniversary policy to anchor on, and what each choice gives for a period already running. Idle until a policy is picked.
 */
export const useTimeOffAssignmentImpact = (params: Params) => {
  const { policyId, userIds } = params;
  return useQuery({
    ...impactQuery(params),
    enabled: Boolean(policyId) && userIds.length > 0,
    // Another date or person keeps the last answer on screen until the new one comes.
    placeholderData: (previous, query) => (query?.queryKey[2] === policyId ? previous : undefined),
  });
};
