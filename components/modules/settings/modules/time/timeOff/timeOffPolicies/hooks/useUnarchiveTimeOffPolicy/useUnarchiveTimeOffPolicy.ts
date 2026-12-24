import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTimeOffPoliciesQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import {
  unarchiveTimeOffPolicyAction,
  type UnarchiveTimeOffPolicyActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/actions/unarchiveTimeOffPolicyAction";

export const useUnarchiveTimeOffPolicy = () => {
  const invalidateTimeOffPolicies = useInvalidateTimeOffPoliciesQuery();

  return useMutation({
    mutationFn: async (payload: UnarchiveTimeOffPolicyActionInput) => {
      const result = await unarchiveTimeOffPolicyAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateTimeOffPolicies();
    },
  });
};
