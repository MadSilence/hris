import { hrisApiTimeOffBusyTimesClient } from "@/api/modules/timeOff/timeOffBusyTimes/clients";
import type {
  SaveTimeOffBusyTimeRequest,
  TimeOffBusyDaysQuery,
} from "@/api/modules/timeOff/timeOffBusyTimes/dto";

export class HrisTimeOffBusyTimesService {
  public async list() {
    return hrisApiTimeOffBusyTimesClient.list();
  }

  public async create(body: SaveTimeOffBusyTimeRequest) {
    return hrisApiTimeOffBusyTimesClient.create(body);
  }

  public async update(id: string, body: SaveTimeOffBusyTimeRequest) {
    return hrisApiTimeOffBusyTimesClient.update(id, body);
  }

  public async delete(id: string) {
    return hrisApiTimeOffBusyTimesClient.delete(id);
  }

  public async days(query: TimeOffBusyDaysQuery) {
    return hrisApiTimeOffBusyTimesClient.days(query);
  }
}

export const hrisTimeOffBusyTimesService = new HrisTimeOffBusyTimesService();
