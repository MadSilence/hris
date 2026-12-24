import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateLeaveTypesQuery } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes";
import {
  archiveLeaveTypeAction,
  type ArchiveLeaveTypeActionInput,
} from "@/components/modules/settings/modules/time/timeOff/leaveTypes/actions/archiveLeaveTypeAction";

export const useArchiveLeaveType = () => {
  const invalidateLeaveTypes = useInvalidateLeaveTypesQuery();

  return useMutation({
    mutationFn: async (payload: ArchiveLeaveTypeActionInput) => {
      const result = await archiveLeaveTypeAction(payload);

      unwrapAction(result);

      return result;
    },
    onSuccess: () => {
      invalidateLeaveTypes();
    },
  });
};
