import { useMutation } from "@tanstack/react-query";
import { useInvalidateTimeOffPoliciesQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import {
  createTimeOffPolicyAction,
  type CreateTimeOffPolicyActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/actions/createTimeOffPolicyAction";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const useCreateTimeOffPolicy = () => {
  const invalidateTimeOffPolicies = useInvalidateTimeOffPoliciesQuery();

  return useMutation({
    mutationFn: async (payload: CreateTimeOffPolicyActionInput) => {
      const result = await createTimeOffPolicyAction(payload);
      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateTimeOffPolicies();
    },
  });
};
