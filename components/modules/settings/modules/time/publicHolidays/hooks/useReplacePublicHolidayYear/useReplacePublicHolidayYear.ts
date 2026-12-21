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
  replacePublicHolidayYearAction,
  type ReplacePublicHolidayYearActionInput,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/replacePublicHolidayYearAction";

type ReplacePublicHolidayYearInput = Omit<ReplacePublicHolidayYearActionInput, "version"> & {
  /** The version an editor was opened with; left out, the calendar's current one is read. */
  version?: number;
};

/** Saves one calendar-year of days in a single request. */
export const useReplacePublicHolidayYear = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();
  const calendarVersion = usePublicHolidayCalendarVersion();

  return useMutation({
    mutationFn: async (payload: ReplacePublicHolidayYearInput) => {
      const version = payload.version ?? (await calendarVersion.read(payload.calendarId));
      return unwrapPublicHolidayAction(await replacePublicHolidayYearAction({ ...payload, version })) ?? [];
    },
    onSuccess: () => {
      invalidatePublicHolidays();
    },
  });
};
