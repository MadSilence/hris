import { internalApiClient } from "@/components/clients/apiClient";
import type {
  TimeOffBusyDayDTO,
  TimeOffBusyDaysQuery,
  TimeOffBusyTimeDTO,
} from "@/api/modules/timeOff/timeOffBusyTimes/dto";

export class TimeOffBusyTimesService {
  public async list(): Promise<TimeOffBusyTimeDTO[]> {
    return internalApiClient.get<TimeOffBusyTimeDTO[]>("/time-off/busy-times");
  }

  public async days(query: TimeOffBusyDaysQuery): Promise<TimeOffBusyDayDTO[]> {
    return internalApiClient.get<TimeOffBusyDayDTO[]>(`/time-off/busy-days?${new URLSearchParams({ ...query })}`);
  }
}

export const timeOffBusyTimesService = new TimeOffBusyTimesService();
