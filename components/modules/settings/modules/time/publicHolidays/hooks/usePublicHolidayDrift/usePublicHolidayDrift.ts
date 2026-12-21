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
  applyPublicHolidayDriftAction,
  dismissPublicHolidayDriftAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/publicHolidayDriftActions";

export type PublicHolidayDriftInput = {
  driftId: string;
  /** The calendar the drift is about; both answers are writes to it and carry its version. */
  calendarId: string | null;
};

/**
 * Applies a provider's holiday changes. The calendar's days move, so every holiday query is stale
 * afterwards; the inbox is the caller's to refresh.
 */
export const useApplyPublicHolidayDrift = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();
  const calendarVersion = usePublicHolidayCalendarVersion();

  return useMutation({
    mutationFn: async ({ driftId, calendarId }: PublicHolidayDriftInput) => {
      const version = calendarId ? await calendarVersion.read(calendarId) : undefined;
      return unwrapPublicHolidayAction(await applyPublicHolidayDriftAction({ driftId, version }));
    },
    onSuccess: () => {
      invalidatePublicHolidays();
    },
  });
};

/** Dismisses them. The days stay, but the calendar's version moves, so it is read again before the next write. */
export const useDismissPublicHolidayDrift = () => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();
  const calendarVersion = usePublicHolidayCalendarVersion();

  return useMutation({
    mutationFn: async ({ driftId, calendarId }: PublicHolidayDriftInput) => {
      const version = calendarId ? await calendarVersion.read(calendarId) : undefined;
      unwrapPublicHolidayAction(await dismissPublicHolidayDriftAction({ driftId, version }));
    },
    onSuccess: () => {
      invalidatePublicHolidays();
    },
  });
};
