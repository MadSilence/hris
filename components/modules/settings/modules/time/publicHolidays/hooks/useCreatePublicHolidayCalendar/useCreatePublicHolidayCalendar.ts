import { useMutation } from "@tanstack/react-query";
import {
  unwrapPublicHolidayAction,
} from "@/components/modules/settings/modules/time/publicHolidays/utils";
import {
  useInvalidatePublicHolidaysQuery
} from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars";
import {
  createPublicHolidayCalendarAction,
  CreatePublicHolidayCalendarActionInput
} from "@/components/modules/settings/modules/time/publicHolidays/actions/createPublicHolidayCalendarAction";

export const useCreatePublicHolidayCalendar = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();

  return useMutation({
    mutationFn: async (payload: CreatePublicHolidayCalendarActionInput) =>
      unwrapPublicHolidayAction(await createPublicHolidayCalendarAction(payload)),
    onSuccess: () => {
      invalidatePublicHolidays();
    },
  });
};
