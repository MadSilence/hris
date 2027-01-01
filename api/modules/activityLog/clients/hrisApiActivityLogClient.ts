import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { ActivityCatalogDTO, ActivityLogPageDTO } from "@/api/modules/activityLog/dto";
import { activityLogParams, type ActivityLogFilters } from "@/models/activityLog";

export class HrisApiActivityLogClient {
  private readonly PATH = "/activity-logs";

  public async search(
    filters: ActivityLogFilters,
    cursor?: string | null,
    limit?: number,
  ): Promise<ActivityLogPageDTO> {
    const params = activityLogParams(filters);
    if (cursor) params.set("cursor", cursor);
    if (limit) params.set("limit", String(limit));

    const query = params.toString();
    return hrisApiClient.get<ActivityLogPageDTO>(query ? `${this.PATH}?${query}` : this.PATH);
  }

  public async catalog(): Promise<ActivityCatalogDTO> {
    return hrisApiClient.get<ActivityCatalogDTO>(`${this.PATH}/catalog`);
  }

  /** The file, streamed. The same filter the screen is showing goes with it. */
  public async export(filters: ActivityLogFilters, format: string): Promise<Response> {
    const params = activityLogParams(filters);
    params.set("format", format);
    return hrisApiClient.fetch(`${this.PATH}/export?${params.toString()}`);
  }
}

export const hrisApiActivityLogClient = new HrisApiActivityLogClient();
