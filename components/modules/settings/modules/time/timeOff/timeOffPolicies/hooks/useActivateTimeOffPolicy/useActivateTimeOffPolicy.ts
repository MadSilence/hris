import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTimeOffPoliciesQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import {
  activateTimeOffPolicyAction,
  type ActivateTimeOffPolicyActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/actions/activateTimeOffPolicyAction";

export const useActivateTimeOffPolicy = () => {
  const invalidateTimeOffPolicies = useInvalidateTimeOffPoliciesQuery();

  return useMutation({
    mutationFn: async (payload: ActivateTimeOffPolicyActionInput) => {
      const result = await activateTimeOffPolicyAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateTimeOffPolicies();
    },
  });
};
