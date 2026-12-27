import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import {
  editTimeOffRequestAction,
  type EditTimeOffRequestActionInput,
} from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/actions/editTimeOffRequestAction";

/**
 * An edit reverses the old charge and takes the new one, so the balance moves even when the number
 * of days is unchanged — the ledger gains two entries either way.
 */
export const useEditTimeOffRequest = () => {
  const invalidateLeave = useInvalidateLeave();

  return useMutation({
    mutationFn: async (payload: EditTimeOffRequestActionInput) => {
      const result = await editTimeOffRequestAction(payload);

      unwrapAction(result);

      return result;
    },
    // Not waited for: the window that sent it closes at once.
    onSuccess: () => { void invalidateLeave(); },
  });
};
