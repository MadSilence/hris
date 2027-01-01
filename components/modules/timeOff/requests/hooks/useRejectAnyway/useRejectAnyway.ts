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
    // Refused too: it was changed or answered elsewhere, and the lists still hold what it was. Not waited for.
    onSettled: () => { void invalidateLeave(); },
  });
};
