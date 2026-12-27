"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarFeedKind } from "@/api/modules/calendarFeeds/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { issueCalendarFeedAction } from "@/components/modules/calendarFeeds/actions/calendarFeedActions";
import { ActionError } from "@/lib/errors/ActionError";

/** The signed-in person's link to a holiday calendar. Asking makes it the first time and hands back the same one after. */
export const useHolidayCalendarLink = (calendarId: string) =>
  useQuery({
    queryKey: ["calendarFeeds", "calendar", calendarId],
    queryFn: async () => {
      const result = await issueCalendarFeedAction({ kind: CalendarFeedKind.Calendar, calendarId });
      if (result.status === ActionStatus.ERROR || !result.data?.path) throw new ActionError(result);
      return `${window.location.origin}/api${result.data.path}`;
    },
    staleTime: Infinity,
  });
