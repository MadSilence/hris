import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateEmployeeTimeOffBalancesQuery } from "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser";
import {
  adjustEmployeeTimeOffBalanceAction,
  type AdjustEmployeeTimeOffBalanceActionInput,
} from "@/components/modules/timeOff/balances/actions/adjustEmployeeTimeOffBalanceAction";

export const useAdjustEmployeeTimeOffBalance = () => {
  const invalidateBalances = useInvalidateEmployeeTimeOffBalancesQuery();

  return useMutation({
    mutationFn: async (payload: AdjustEmployeeTimeOffBalanceActionInput) => {
      const result = await adjustEmployeeTimeOffBalanceAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateBalances();
    },
  });
};
