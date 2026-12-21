import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getPublicHolidaysQueryKey } from "@/components/modules/settings/modules/time/publicHolidays/utils";
import { publicHolidaysService } from "@/components/modules/settings/modules/time/publicHolidays/services/publicHolidaysService";

type UsePublicHolidaysArgs = {
  calendarId: string;
  /** Omit for every year the calendar holds. */
  year?: number;
  enabled?: boolean;
};

export const usePublicHolidays = ({ calendarId, year, enabled = true }: UsePublicHolidaysArgs) => {
  return useQuery({
    queryKey: getPublicHolidaysQueryKey(calendarId, year),
    // The year select is a control: emptying the table between years reads as "this year has no holidays"
    // for as long as the request takes.
    placeholderData: keepPreviousData,
    queryFn: () => publicHolidaysService.list(calendarId, year),
    enabled: enabled && Boolean(calendarId && calendarId !== "undefined"),
  });
};
