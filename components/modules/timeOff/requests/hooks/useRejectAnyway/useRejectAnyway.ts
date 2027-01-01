import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import {
  rejectAnywayTimeOffRequestAction,
  type RejectAnywayActionInput,
} from "@/components/modules/timeOff/requests/actions/rejectAnywayTimeOffRequestAction";

/** Reject Anyway. It gives the days back, so balances are refreshed too. */
export const useRejectAnyway = () => {
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: RejectAnywayActionInput) => {
      const result = await rejectAnywayTimeOffRequestAction(payload);
      unwrapAction(result);
      return result;
    },
    // Not waited for: the window that sent it closes at once.
    onSuccess: () => { void invalidateLeave(); },
  });
};
