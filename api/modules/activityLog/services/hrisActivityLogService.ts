import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { ActivityCatalogDTO, ActivityLogPageDTO } from "@/api/modules/activityLog/dto";
import { activityLogParams, type ActivityCatalog, type ActivityLogFilters, type ActivityLogPage } from "@/models/activityLog";

const PATH = "/activity-logs";

export class HrisActivityLogService {
  public async search(
    filters: ActivityLogFilters,
    cursor?: string | null,
    limit?: number,
  ): Promise<ActivityLogPage> {
    const params = activityLogParams(filters);
    if (cursor) params.set("cursor", cursor);
    if (limit) params.set("limit", String(limit));

    const query = params.toString();
    return hrisApiClient.get<ActivityLogPageDTO>(query ? `${PATH}?${query}` : PATH);
  }

  public async catalog(): Promise<ActivityCatalog> {
    return hrisApiClient.get<ActivityCatalogDTO>(`${PATH}/catalog`);
  }

  /** The file, streamed. The same filter the screen is showing goes with it. */
  public async export(filters: ActivityLogFilters, format: string): Promise<Response> {
    const params = activityLogParams(filters);
    params.set("format", format);
    return hrisApiClient.fetch(`${PATH}/export?${params.toString()}`);
  }
}

export const hrisActivityLogService = new HrisActivityLogService();
