import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import {
  cancelTimeOffRequestAction,
  type CancelTimeOffRequestActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/actions/cancelTimeOffRequestAction";

export const useCancelTimeOffRequest = () => {
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: CancelTimeOffRequestActionInput) => {
      const result = await cancelTimeOffRequestAction(payload);

      unwrapAction(result);

      return result;
    },
    // Not waited for: the window that sent it closes at once.
    onSuccess: () => { void invalidateLeave(); },
  });
};
