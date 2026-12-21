import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";

import {
  getPublicHolidayOverridesQueryKey,
  unwrapPublicHolidayAction,
} from "@/components/modules/settings/modules/time/publicHolidays/utils";
import { publicHolidaysService } from "@/components/modules/settings/modules/time/publicHolidays/services/publicHolidaysService";
import {
  useInvalidatePublicHolidaysQuery
} from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars";
import {
  usePublicHolidayCalendarVersion
} from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendarVersion";
import {
  revertPublicHolidayOverrideAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/revertPublicHolidayOverrideAction";

type UsePublicHolidayOverridesArgs = {
  calendarId: string;
  year: number;
  /** Off for a calendar with no provider: it has nothing to override. */
  enabled?: boolean;
};

/** The company's overrides of the provider's days in one year — read beside the days. */
export const usePublicHolidayOverrides = ({ calendarId, year, enabled = true }: UsePublicHolidayOverridesArgs) => {
  return useQuery({
    queryKey: getPublicHolidayOverridesQueryKey(calendarId, year),
    placeholderData: keepPreviousData,
    queryFn: () => publicHolidaysService.listOverrides(calendarId, year),
    enabled: enabled && Boolean(calendarId && calendarId !== "undefined"),
  });
};

/**
 * "Revert to Provider". The day, its observed date and the calendar's version all move, so every holiday
 * query is stale afterwards — the overrides included, since they live under the same key.
 */
export const useRevertPublicHolidayOverride = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();
  const calendarVersion = usePublicHolidayCalendarVersion();

  return useMutation({
    mutationFn: async ({ overrideId, calendarId }: { overrideId: string; calendarId: string }) => {
      const version = await calendarVersion.read(calendarId);
      return unwrapPublicHolidayAction(await revertPublicHolidayOverrideAction({ overrideId, version }));
    },
    onSuccess: () => {
      invalidatePublicHolidays();
    },
  });
};
