import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import {
  rejectTimeOffRequestAction,
  type RejectTimeOffRequestActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/actions/rejectTimeOffRequestAction";

export const useRejectTimeOffRequest = () => {
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: RejectTimeOffRequestActionInput) => {
      const result = await rejectTimeOffRequestAction(payload);

      unwrapAction(result);

      return result;
    },
    // Not waited for: the window that sent it closes at once.
    onSuccess: () => { void invalidateLeave(); },
  });
};
