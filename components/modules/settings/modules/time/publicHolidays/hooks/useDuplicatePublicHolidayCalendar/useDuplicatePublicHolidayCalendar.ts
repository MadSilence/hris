import { useMutation } from "@tanstack/react-query";
import {
  unwrapPublicHolidayAction,
} from "@/components/modules/settings/modules/time/publicHolidays/utils";
import {
  useInvalidatePublicHolidaysQuery
} from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars";
import {
  duplicatePublicHolidayCalendarAction,
  DuplicatePublicHolidayCalendarActionInput
} from "@/components/modules/settings/modules/time/publicHolidays/actions/duplicatePublicHolidayCalendarAction";

export const useDuplicatePublicHolidayCalendar = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();

  return useMutation({
    mutationFn: async (payload: DuplicatePublicHolidayCalendarActionInput) =>
      unwrapPublicHolidayAction(await duplicatePublicHolidayCalendarAction(payload)),
    onSuccess: () => {
      invalidatePublicHolidays();
    },
  });
};
