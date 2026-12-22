import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { UpdateOfficeActionInput } from "@/components/modules/settings/modules/office/actions/updateOfficeAction";
import { updateOfficeAction } from "@/components/modules/settings/modules/office/actions/updateOfficeAction";
import { useInvalidateOfficeQuery } from "@/components/modules/settings/modules/office/hooks/useOffice";

export const useUpdateOfficeAction = () => {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateOfficeQuery();

  return useMutation({
    mutationFn: (payload: UpdateOfficeActionInput) =>
      updateOfficeAction(payload),
    onSuccess: (result, payload) => {
      // Everybody's days off follow their office's calendar.
      if (payload.holidayCalendar && result.status === ActionStatus.SUCCESS) return queryClient.invalidateQueries();
      return invalidate();
    },
  });
};
