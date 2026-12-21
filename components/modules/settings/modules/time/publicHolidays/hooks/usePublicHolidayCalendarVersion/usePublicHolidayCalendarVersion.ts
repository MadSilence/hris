import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import {
  getPublicHolidayCalendarQueryKey,
  getPublicHolidayCalendarsQueryKey,
} from "@/components/modules/settings/modules/time/publicHolidays/utils";
import {
  publicHolidayCalendarsService
} from "@/components/modules/settings/modules/time/publicHolidays/services/publicHolidayCalendarsService";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import type { PublicHolidayCalendarVersion } from "@/api/modules/publicHolidays/calendars/dto";

const fresh = (queryClient: QueryClient, queryKey: unknown[]) => !queryClient.getQueryState(queryKey)?.isInvalidated;

/**
 * The calendar's version a write must carry. Every write is refused without one, so a calendar this screen has not
 * read (a brand-new one, one named only by a notification) or whose cache a write has just made stale is read again
 * rather than sent with a guess.
 */
export const readCalendarVersion = async (
  queryClient: QueryClient,
  calendarId: string,
): Promise<number | undefined> => {
  const detailKey = getPublicHolidayCalendarQueryKey(calendarId);
  const listKey = getPublicHolidayCalendarsQueryKey();
  const known = [
    fresh(queryClient, detailKey) ? queryClient.getQueryData<PublicHolidayCalendar>(detailKey)?.version : undefined,
    fresh(queryClient, listKey)
      ? queryClient.getQueryData<PublicHolidayCalendar[]>(listKey)?.find((c) => c.id === calendarId)?.version
      : undefined,
  ].filter((version): version is number => typeof version === "number");
  if (known.length > 0) return Math.max(...known);

  const calendar = await queryClient.fetchQuery({
    queryKey: detailKey,
    queryFn: () => publicHolidayCalendarsService.getById(calendarId),
    staleTime: 0,
  });
  return calendar.version;
};

/** Puts the version a write answered into both caches, so the next write carries it before any refetch lands. */
export const rememberCalendarVersion = (queryClient: QueryClient, answer: PublicHolidayCalendarVersion | undefined) => {
  if (!answer?.id || typeof answer.version !== "number") return;
  const { id, version } = answer;
  queryClient.setQueryData<PublicHolidayCalendar>(getPublicHolidayCalendarQueryKey(id), (calendar) =>
    calendar ? { ...calendar, version } : calendar,
  );
  queryClient.setQueryData<PublicHolidayCalendar[]>(getPublicHolidayCalendarsQueryKey(), (calendars) =>
    calendars?.map((calendar) => (calendar.id === id ? { ...calendar, version } : calendar)),
  );
};

export const usePublicHolidayCalendarVersion = () => {
  const queryClient = useQueryClient();
  return {
    read: (calendarId: string) => readCalendarVersion(queryClient, calendarId),
    remember: (answer: PublicHolidayCalendarVersion | undefined) => rememberCalendarVersion(queryClient, answer),
  };
};
