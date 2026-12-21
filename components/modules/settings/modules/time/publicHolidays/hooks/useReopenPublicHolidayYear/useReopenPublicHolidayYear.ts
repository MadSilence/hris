import { useMutation } from "@tanstack/react-query";
import {
  unwrapPublicHolidayAction,
} from "@/components/modules/settings/modules/time/publicHolidays/utils";
import {
  useInvalidatePublicHolidaysQuery
} from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars";
import {
  usePublicHolidayCalendarVersion
} from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendarVersion";
import {
  reopenPublicHolidayYearAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/reopenPublicHolidayYearAction";

/** Opens a year that has ended for one correction today; the calendar's reopened year comes back with the refetch. */
export const useReopenPublicHolidayYear = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();
  const calendarVersion = usePublicHolidayCalendarVersion();

  return useMutation({
    mutationFn: async (payload: { calendarId: string; year: number }) => {
      const version = await calendarVersion.read(payload.calendarId);
      return unwrapPublicHolidayAction(await reopenPublicHolidayYearAction({ ...payload, version }));
    },
    onSuccess: (answer) => {
      calendarVersion.remember(answer);
      invalidatePublicHolidays();
    },
  });
};
