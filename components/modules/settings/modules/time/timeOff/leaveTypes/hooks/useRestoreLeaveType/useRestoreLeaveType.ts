import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeaveTypesQuery } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes";
import {
  restoreLeaveTypeAction,
  type RestoreLeaveTypeActionInput,
} from "@/components/modules/settings/modules/time/timeOff/leaveTypes/actions/restoreLeaveTypeAction";

export const useRestoreLeaveType = () => {
  const invalidateLeaveTypes = useInvalidateLeaveTypesQuery();

  return useMutation({
    mutationFn: async (payload: RestoreLeaveTypeActionInput) => {
      const result = await restoreLeaveTypeAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateLeaveTypes();
    },
  });
};
