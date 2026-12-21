import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getHolidayCalendarBindingQueryKey,
  unwrapPublicHolidayAction as unwrap,
} from "@/components/modules/settings/modules/time/publicHolidays/utils";
import { holidayCalendarBindingsService } from "@/components/modules/settings/modules/time/publicHolidays/services/holidayCalendarBindingsService";
import {
  previewHolidayCalendarBindingAction,
  setHolidayCalendarBindingAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/holidayCalendarBindingActions";
import type { HolidayCalendarBindingKind, HolidayCalendarBindingRequest } from "@/models/publicHolidays/binding";

/** The Holiday Calendar field of an office, a legal entity (`refId`) or the company default (`null`). */
export const useHolidayCalendarBinding = (kind: HolidayCalendarBindingKind, refId: string | null, enabled = true) =>
  useQuery({
    queryKey: getHolidayCalendarBindingQueryKey(kind, refId),
    queryFn: () => holidayCalendarBindingsService.get(kind, refId),
    enabled: enabled && (kind === "COMPANY_DEFAULT" || Boolean(refId)),
  });

export const usePreviewHolidayCalendarBinding = () =>
  useMutation({
    mutationFn: async (payload: HolidayCalendarBindingRequest) => unwrap(await previewHolidayCalendarBindingAction(payload)),
  });

/**
 * Applies the field. Everybody's calendar may have moved — the people of this place, and those handed to
 * the next binding down — so every holiday and people query is stale afterwards.
 */
export const useSetHolidayCalendarBinding = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: HolidayCalendarBindingRequest) => unwrap(await setHolidayCalendarBindingAction(payload)),
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  });
};
