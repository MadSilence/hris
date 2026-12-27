import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import {
  decideCancellationAction,
  type DecideCancellationActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/actions/decideCancellationAction";

/**
 * Confirming returns the days to the balance and declining leaves the absence standing, so both
 * outcomes change a balance and both invalidate it.
 */
export const useDecideCancellation = () => {
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: DecideCancellationActionInput) => {
      const result = await decideCancellationAction(payload);

      unwrapAction(result);

      return result;
    },
    // Not waited for: the window that sent it closes at once.
    onSuccess: () => { void invalidateLeave(); },
  });
};
