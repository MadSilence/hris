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
  updatePublicHolidayCalendarAction,
  type UpdatePublicHolidayCalendarActionInput,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/updatePublicHolidayCalendarAction";

/** The calendar's own fields. A body without a version carries the calendar's current one. */
export const useUpdatePublicHolidayCalendar = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();
  const calendarVersion = usePublicHolidayCalendarVersion();

  return useMutation({
    mutationFn: async ({ id, body }: UpdatePublicHolidayCalendarActionInput) => {
      const version = body.version ?? (await calendarVersion.read(id));
      return unwrapPublicHolidayAction(await updatePublicHolidayCalendarAction({ id, body: { ...body, version } }));
    },
    onSuccess: (answer) => {
      calendarVersion.remember(answer);
      invalidatePublicHolidays();
    },
  });
};
