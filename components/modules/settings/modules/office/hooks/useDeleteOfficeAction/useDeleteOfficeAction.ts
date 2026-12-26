import { useMutation } from "@tanstack/react-query";
import type { DeleteOfficeActionInput } from "@/components/modules/settings/modules/office/actions/deleteOfficeAction";
import { deleteOfficeAction } from "@/components/modules/settings/modules/office/actions/deleteOfficeAction";
import { useInvalidateHolidays } from "@/components/modules/publicHolidays/data";
import { useInvalidateOfficeQuery } from "@/components/modules/settings/modules/office/hooks/useOffice";

export const useDeleteOfficeAction = () => {
  const invalidate = useInvalidateOfficeQuery();
  const invalidateHolidays = useInvalidateHolidays();

  return useMutation({
    mutationFn: (payload: DeleteOfficeActionInput) =>
      deleteOfficeAction(payload),
    // Not waited for: the page leaves for the list, and read again before that it would say the office is not found.
    onSuccess: () => {
      void invalidate();
      void invalidateHolidays();
    },
  });
};
