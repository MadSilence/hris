import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getTimeOffBusyQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import {
  deleteTimeOffBusyTimeAction,
  type DeleteTimeOffBusyTimeActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/actions/deleteTimeOffBusyTimeAction";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const useDeleteTimeOffBusyTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: DeleteTimeOffBusyTimeActionInput) => {
      const result = await deleteTimeOffBusyTimeAction(payload);
      unwrapAction(result);
      return result;
    },
    // The days a request form shows follow the busy times.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: getTimeOffBusyQueryKey() }),
  });
};
