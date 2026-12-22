import { useQuery } from "@tanstack/react-query";

import { getHolidayCalendarBindingQueryKey } from "@/components/modules/settings/modules/time/publicHolidays/utils";
import { holidayCalendarBindingsService } from "@/components/modules/settings/modules/time/publicHolidays/services/holidayCalendarBindingsService";
import type { HolidayCalendarBindingKind } from "@/models/publicHolidays/binding";

/** The holiday calendar of an office (`refId`) or the company default (`null`); both are saved with their page. */
export const useHolidayCalendarBinding = (kind: HolidayCalendarBindingKind, refId: string | null, enabled = true) =>
  useQuery({
    queryKey: getHolidayCalendarBindingQueryKey(kind, refId),
    queryFn: () => holidayCalendarBindingsService.get(kind, refId),
    enabled: enabled && (kind === "COMPANY_DEFAULT" || Boolean(refId)),
  });
