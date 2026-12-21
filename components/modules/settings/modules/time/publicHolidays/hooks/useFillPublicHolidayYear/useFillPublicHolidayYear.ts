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
  fillPublicHolidayYearAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/fillPublicHolidayYearAction";

/** The answer carries no version, so the calendar is read again before the next write. */
export const useFillPublicHolidayYear = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();
  const calendarVersion = usePublicHolidayCalendarVersion();

  return useMutation({
    mutationFn: async (payload: { calendarId: string; year: number }) => {
      const version = await calendarVersion.read(payload.calendarId);
      return unwrapPublicHolidayAction(await fillPublicHolidayYearAction({ ...payload, version }));
    },
    onSuccess: () => {
      invalidatePublicHolidays();
    },
  });
};
