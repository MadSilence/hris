import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeaveTypesQuery } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes";
import {
  createLeaveTypeAction,
  type CreateLeaveTypeActionInput,
} from "@/components/modules/settings/modules/time/timeOff/leaveTypes/actions/createLeaveTypeAction";

export const useCreateLeaveType = () => {
  const invalidateLeaveTypes = useInvalidateLeaveTypesQuery();

  return useMutation({
    mutationFn: async (payload: CreateLeaveTypeActionInput) => {
      const result = await createLeaveTypeAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateLeaveTypes();
    },
  });
};
