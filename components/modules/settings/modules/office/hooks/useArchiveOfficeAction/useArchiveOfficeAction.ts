import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  archiveOfficeAction,
  restoreOfficeAction,
  type ArchiveOfficeActionInput,
} from "@/components/modules/settings/modules/office/actions/archiveOfficeAction";
import { useInvalidateOfficeQuery } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { getHolidayCalendarBindingQueryKey } from "@/components/modules/settings/modules/time/publicHolidays/utils";

export const useArchiveOfficeAction = () => {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateOfficeQuery();

  return useMutation({
    mutationFn: (payload: ArchiveOfficeActionInput) => archiveOfficeAction(payload),
    // The archive ends the office's holiday calendar, and its page stays open.
    onSuccess: (_result, { id }) =>
      Promise.all([
        invalidate(),
        queryClient.invalidateQueries({ queryKey: getHolidayCalendarBindingQueryKey("OFFICE", id) }),
      ]),
  });
};

export const useRestoreOfficeAction = () => {
  const invalidate = useInvalidateOfficeQuery();

  return useMutation({
    mutationFn: (id: string) => restoreOfficeAction({ id }),
    onSuccess: () => invalidate(),
  });
};
