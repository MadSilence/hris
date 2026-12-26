import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getTimeOffPolicyPlannedChangeQueryKey, TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/services/timeOffPoliciesService";
import {
  planTimeOffPolicyChangeAction,
  removeTimeOffPolicyPlannedChangeAction,
  type PlanTimeOffPolicyChangeActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/actions/planTimeOffPolicyChangeAction";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** The change a policy has waiting for a later day. */
export const useTimeOffPolicyPlannedChange = (policyId: string) =>
  useQuery({
    queryKey: getTimeOffPolicyPlannedChangeQueryKey(policyId),
    queryFn: () => timeOffPoliciesService.plannedChange(policyId),
  });

const useRefreshPolicies = () => {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: [TIME_OFF_QUERY_KEY, "policies"] });
};

export const usePlanTimeOffPolicyChange = () => {
  const refresh = useRefreshPolicies();
  return useMutation({
    mutationFn: async (input: PlanTimeOffPolicyChangeActionInput) => {
      const result = await planTimeOffPolicyChangeAction(input);
      unwrapAction(result);
    },
    onSuccess: refresh,
  });
};

export const useRemoveTimeOffPolicyPlannedChange = () => {
  const refresh = useRefreshPolicies();
  return useMutation({
    mutationFn: async (id: string) => {
      const result = await removeTimeOffPolicyPlannedChangeAction({ id });
      unwrapAction(result);
    },
    onSuccess: refresh,
  });
};
