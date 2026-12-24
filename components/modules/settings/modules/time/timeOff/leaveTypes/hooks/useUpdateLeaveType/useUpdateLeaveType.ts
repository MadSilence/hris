import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeaveTypesQuery } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes";
import {
  updateLeaveTypeAction,
  type UpdateLeaveTypeActionInput,
} from "@/components/modules/settings/modules/time/timeOff/leaveTypes/actions/updateLeaveTypeAction";

export const useUpdateLeaveType = () => {
  const invalidateLeaveTypes = useInvalidateLeaveTypesQuery();

  return useMutation({
    mutationFn: async (payload: UpdateLeaveTypeActionInput) => {
      const result = await updateLeaveTypeAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateLeaveTypes();
    },
  });
};
