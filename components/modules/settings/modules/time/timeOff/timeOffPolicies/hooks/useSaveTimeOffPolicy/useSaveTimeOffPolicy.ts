import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useInvalidateTimeOffPoliciesQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import {
  saveTimeOffPolicyAction,
  type SaveTimeOffPolicyActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/actions/saveTimeOffPolicyAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** One call for the whole policy; it invalidates the policy's whole subtree rather than naming each query. */
export const useSaveTimeOffPolicy = () => {
  const invalidateTimeOffPolicies = useInvalidateTimeOffPoliciesQuery();
  const queryClient = useQueryClient();
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: SaveTimeOffPolicyActionInput) => {
      const result = await saveTimeOffPolicyAction(payload);
      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateTimeOffPolicies();
      void queryClient.invalidateQueries({ queryKey: [TIME_OFF_QUERY_KEY, "policies"] });
      void invalidateLeave();
    },
  });
};
