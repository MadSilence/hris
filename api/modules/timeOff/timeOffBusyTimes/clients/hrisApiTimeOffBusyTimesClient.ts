import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  SaveTimeOffBusyTimeRequest,
  TimeOffBusyDayDTO,
  TimeOffBusyDaysQuery,
  TimeOffBusyTimeDTO,
} from "@/api/modules/timeOff/timeOffBusyTimes/dto";

export class HrisApiTimeOffBusyTimesClient {
  private readonly BASE_PATH = "/time-off/busy-times";

  public async list(): Promise<TimeOffBusyTimeDTO[]> {
    return hrisApiClient.get<TimeOffBusyTimeDTO[]>(this.BASE_PATH);
  }

  public async create(body: SaveTimeOffBusyTimeRequest): Promise<TimeOffBusyTimeDTO> {
    return hrisApiClient.post<TimeOffBusyTimeDTO>(this.BASE_PATH, { ...body });
  }

  public async update(id: string, body: SaveTimeOffBusyTimeRequest): Promise<TimeOffBusyTimeDTO> {
    return hrisApiClient.put<TimeOffBusyTimeDTO, SaveTimeOffBusyTimeRequest>(`${this.BASE_PATH}/${id}`, body);
  }

  public async delete(id: string): Promise<void> {
    await hrisApiClient.delete(`${this.BASE_PATH}/${id}`);
  }

  public async days(query: TimeOffBusyDaysQuery): Promise<TimeOffBusyDayDTO[]> {
    return hrisApiClient.get<TimeOffBusyDayDTO[]>(`/time-off/busy-days?${new URLSearchParams({ ...query })}`);
  }
}

export const hrisApiTimeOffBusyTimesClient = new HrisApiTimeOffBusyTimesClient();
