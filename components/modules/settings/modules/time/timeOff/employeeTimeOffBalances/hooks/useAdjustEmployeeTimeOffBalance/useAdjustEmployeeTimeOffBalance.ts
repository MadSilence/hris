import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateEmployeeTimeOffBalancesQuery } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import {
  adjustEmployeeTimeOffBalanceAction,
  type AdjustEmployeeTimeOffBalanceActionInput,
} from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/actions/adjustEmployeeTimeOffBalanceAction";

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
