import { useQuery } from "@tanstack/react-query";
import type { TimeOffBusyDaysQuery } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { getTimeOffBusyQueryKey } from "@/components/modules/timeOff/utils";
import { timeOffBusyTimesService } from "@/components/modules/timeOff/data/services/timeOffBusyTimesService";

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
