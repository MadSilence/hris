import { internalApiClient } from "@/components/clients/apiClient";
import type { CalendarFeedDTO } from "@/api/modules/calendarFeeds/dto";

export class CalendarFeedsService {
  /** The signed-in person's live links, without their URLs. */
  public async listMine(): Promise<CalendarFeedDTO[]> {
    return internalApiClient.get<CalendarFeedDTO[]>("/calendar-feeds");
  }
}

export const calendarFeedsService = new CalendarFeedsService();
