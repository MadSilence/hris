import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { adjustPolicyBalancesAction, type AdjustPolicyBalancesInput } from "../../actions/adjustPolicyBalancesAction";

export const useAdjustPolicyBalances = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AdjustPolicyBalancesInput) => unwrapAction(await adjustPolicyBalancesAction(input)),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: [TIME_OFF_QUERY_KEY] }); },
  });
};
