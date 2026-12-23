import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { getTimeOffBusyQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import {
  saveTimeOffBusyTimeAction,
  type SaveTimeOffBusyTimeActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/actions/saveTimeOffBusyTimeAction";

export const useSaveTimeOffBusyTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: SaveTimeOffBusyTimeActionInput) => {
      const result = await saveTimeOffBusyTimeAction(payload);
      if (result.status === ActionStatus.ERROR) throw new Error(result.errorMessage);
      return result;
    },
    // The days a request form shows follow the busy times.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: getTimeOffBusyQueryKey() }),
  });
};
