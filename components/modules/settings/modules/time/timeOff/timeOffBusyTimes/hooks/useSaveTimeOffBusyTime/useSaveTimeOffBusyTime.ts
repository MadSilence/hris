import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getTimeOffBusyQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import {
  saveTimeOffBusyTimeAction,
  type SaveTimeOffBusyTimeActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/actions/saveTimeOffBusyTimeAction";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const useSaveTimeOffBusyTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: SaveTimeOffBusyTimeActionInput) => {
      const result = await saveTimeOffBusyTimeAction(payload);
      unwrapAction(result);
      return result;
    },
    // The days a request form shows follow the busy times.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: getTimeOffBusyQueryKey() }),
  });
};
