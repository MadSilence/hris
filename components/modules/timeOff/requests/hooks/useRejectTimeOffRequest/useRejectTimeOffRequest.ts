import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import {
  rejectTimeOffRequestAction,
  type RejectTimeOffRequestActionInput,
} from "@/components/modules/timeOff/requests/actions/rejectTimeOffRequestAction";

export const useRejectTimeOffRequest = () => {
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: RejectTimeOffRequestActionInput) => {
      const result = await rejectTimeOffRequestAction(payload);

      unwrapAction(result);

      return result;
    },
    // Refused too: it was changed or answered elsewhere, and the lists still hold what it was. Not waited for.
    onSettled: () => { void invalidateLeave(); },
  });
};
