import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTimeOffRequestsQuery } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestsByUser";
import { useInvalidateEmployeeTimeOffBalancesQuery } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import {
  rejectTimeOffRequestAction,
  type RejectTimeOffRequestActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/actions/rejectTimeOffRequestAction";

export const useRejectTimeOffRequest = () => {
  const invalidateRequests = useInvalidateTimeOffRequestsQuery();
  const invalidateBalances = useInvalidateEmployeeTimeOffBalancesQuery();

  return useMutation({
    mutationFn: async (payload: RejectTimeOffRequestActionInput) => {
      const result = await rejectTimeOffRequestAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateRequests();
      invalidateBalances();
    },
  });
};
