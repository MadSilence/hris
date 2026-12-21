import { useMutation } from "@tanstack/react-query";
import type { PublicHolidayCalendarVersion } from "@/api/modules/publicHolidays/calendars/dto";
import type { ActionResult } from "@/lib/errors/withActionError";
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
  activatePublicHolidayCalendarAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/activatePublicHolidayCalendarAction";
import {
  deactivatePublicHolidayCalendarAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/deactivatePublicHolidayCalendarAction";
import {
  archivePublicHolidayCalendarAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/archivePublicHolidayCalendarAction";
import {
  restorePublicHolidayCalendarAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/restorePublicHolidayCalendarAction";
import {
  deletePublicHolidayCalendarAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/deletePublicHolidayCalendarAction";

type VersionedCalendarAction = (input: {
  id: string;
  version: number | undefined;
}) => Promise<ActionResult<PublicHolidayCalendarVersion | void>>;

const useVersionedCalendarMutation = (action: VersionedCalendarAction) => {
  const invalidatePublicHolidays = useInvalidatePublicHolidaysQuery();
  const calendarVersion = usePublicHolidayCalendarVersion();

  return useMutation({
    mutationFn: async (payload: { id: string }) => {
      const version = await calendarVersion.read(payload.id);
      return unwrapPublicHolidayAction(await action({ id: payload.id, version }));
    },
    onSuccess: (answer) => {
      calendarVersion.remember(answer ?? undefined);
      invalidatePublicHolidays();
    },
  });
};

export const useActivatePublicHolidayCalendar = () =>
  useVersionedCalendarMutation(activatePublicHolidayCalendarAction);

export const useDeactivatePublicHolidayCalendar = () =>
  useVersionedCalendarMutation(deactivatePublicHolidayCalendarAction);

export const useArchivePublicHolidayCalendar = () =>
  useVersionedCalendarMutation(archivePublicHolidayCalendarAction);

export const useRestorePublicHolidayCalendar = () =>
  useVersionedCalendarMutation(restorePublicHolidayCalendarAction);

export const useDeletePublicHolidayCalendar = () =>
  useVersionedCalendarMutation(deletePublicHolidayCalendarAction);
