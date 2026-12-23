import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { turnOffTimeOffPolicyAction } from "../../actions/turnOffTimeOffPolicyAction";
import { useInvalidateTimeOffPoliciesQuery } from "../useTimeOffPolicies";

export const useTurnOffTimeOffPolicy = () => {
  const invalidate = useInvalidateTimeOffPoliciesQuery();
  return useMutation({
    mutationFn: async (id: string) => unwrapAction(await turnOffTimeOffPolicyAction(id)),
    onSuccess: invalidate,
  });
};
