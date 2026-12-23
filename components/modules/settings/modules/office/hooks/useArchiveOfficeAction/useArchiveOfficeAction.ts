import { useMutation } from "@tanstack/react-query";
import {
  archiveOfficeAction,
  restoreOfficeAction,
  type ArchiveOfficeActionInput,
} from "@/components/modules/settings/modules/office/actions/archiveOfficeAction";
import { useInvalidateHolidays } from "@/components/modules/publicHolidays/data";
import { useInvalidateOfficeQuery } from "@/components/modules/settings/modules/office/hooks/useOffice";

export const useArchiveOfficeAction = () => {
  const invalidate = useInvalidateOfficeQuery();
  const invalidateHolidays = useInvalidateHolidays();

  return useMutation({
    mutationFn: (payload: ArchiveOfficeActionInput) => archiveOfficeAction(payload),
    // The archive takes the office's line out of who gets what, and its people have another calendar.
    onSuccess: () => Promise.all([invalidate(), invalidateHolidays()]),
  });
};

export const useRestoreOfficeAction = () => {
  const invalidate = useInvalidateOfficeQuery();

  return useMutation({
    mutationFn: (id: string) => restoreOfficeAction({ id }),
    onSuccess: () => invalidate(),
  });
};
