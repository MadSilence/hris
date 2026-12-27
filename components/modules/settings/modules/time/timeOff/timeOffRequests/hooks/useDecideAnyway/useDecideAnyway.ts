import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import {
  decideAnywayTimeOffRequestAction,
  type DecideAnywayActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/actions/decideAnywayTimeOffRequestAction";

/** Approve Anyway / Reject Anyway. A rejection gives the days back, so balances are refreshed too. */
export const useDecideAnyway = () => {
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: DecideAnywayActionInput) => {
      const result = await decideAnywayTimeOffRequestAction(payload);
      unwrapAction(result);
      return result;
    },
    // Not waited for: the window that sent it closes at once.
    onSuccess: () => { void invalidateLeave(); },
  });
};
