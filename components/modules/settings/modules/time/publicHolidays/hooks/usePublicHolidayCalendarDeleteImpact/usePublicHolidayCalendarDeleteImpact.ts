import { useQuery } from "@tanstack/react-query";
import { getPublicHolidayCalendarDeleteImpactQueryKey } from "@/components/modules/settings/modules/time/publicHolidays/utils";
import { publicHolidayCalendarsService } from "@/components/modules/settings/modules/time/publicHolidays/services/publicHolidayCalendarsService";

/**
 * What deleting a calendar takes with it. Asked only while the Delete dialog is open and always fresh: a
 * stale count is worse than none. One retry, so a dead endpoint says so quickly.
 */
export const usePublicHolidayCalendarDeleteImpact = (calendarId: string | null) =>
  useQuery({
    queryKey: getPublicHolidayCalendarDeleteImpactQueryKey(calendarId),
    queryFn: () => publicHolidayCalendarsService.getDeleteImpact(calendarId as string),
    enabled: Boolean(calendarId),
    staleTime: 0,
    retry: 1,
  });
