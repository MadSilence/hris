import { useQuery } from "@tanstack/react-query";
import type { TimeOffBusyDaysQuery } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { getTimeOffBusyQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffBusyTimesService } from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/services";

export const useTimeOffBusyTimes = () =>
  useQuery({
    queryKey: [...getTimeOffBusyQueryKey(), "times"],
    queryFn: () => timeOffBusyTimesService.list(),
  });

/** The days of a request that a busy time holds; asked only once the days are picked. */
export const useTimeOffBusyDays = (query: TimeOffBusyDaysQuery | null) =>
  useQuery({
    queryKey: [...getTimeOffBusyQueryKey(), "days", query],
    queryFn: () => timeOffBusyTimesService.days(query as TimeOffBusyDaysQuery),
    enabled: query !== null,
  });
