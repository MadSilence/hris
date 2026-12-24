import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTimeOffPoliciesQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import {
  duplicateTimeOffPolicyAction,
  type DuplicateTimeOffPolicyActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/actions/duplicateTimeOffPolicyAction";

export const useDuplicateTimeOffPolicy = () => {
  const invalidateTimeOffPolicies = useInvalidateTimeOffPoliciesQuery();

  return useMutation({
    mutationFn: async (payload: DuplicateTimeOffPolicyActionInput) => {
      const result = await duplicateTimeOffPolicyAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateTimeOffPolicies();
    },
  });
};
