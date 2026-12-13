import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { PublicHolidayCalendarDeleteImpact } from "@/models/publicHolidays/calendar";
import type {
  CreatePublicHolidayCalendarRequest,
  PublicHolidayCalendarDTO,
  RenamePublicHolidayCalendarRequest,
  UpdatePublicHolidayCalendarRequest,
  UpdatePublicHolidayCalendarResponse,
} from "@/api/modules/publicHolidays/calendars/dto";
import { publicHolidayCalendarMapper } from "@/api/modules/publicHolidays/calendars/mappers";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import type {
  PublicHolidayDriftApplyResult,
  PublicHolidayYearFillResult,
} from "@/api/modules/publicHolidays/calendars/dto";

export class HrisApiPublicHolidayCalendarsClient {
  private readonly BASE_PATH = "/public-holiday-calendars";

  public async create(
    body: CreatePublicHolidayCalendarRequest
  ): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(
      `${this.BASE_PATH}/create`,
      body as unknown as Record<string, unknown>
    );
  }

  public async list(): Promise<PublicHolidayCalendar[]> {
    const dtos = await hrisApiClient.get<PublicHolidayCalendarDTO[]>(
      this.BASE_PATH
    );

    return publicHolidayCalendarMapper.mapPublicHolidayCalendarDTOs(dtos);
  }

  public async getById(id: string): Promise<PublicHolidayCalendar> {
    const dto = await hrisApiClient.get<PublicHolidayCalendarDTO>(
      `${this.BASE_PATH}/${id}`
    );

    return publicHolidayCalendarMapper.mapPublicHolidayCalendarDTO(dto);
  }

  public async update(
    id: string,
    body: UpdatePublicHolidayCalendarRequest
  ): Promise<UpdatePublicHolidayCalendarResponse> {
    return hrisApiClient.patch<
      UpdatePublicHolidayCalendarResponse,
      UpdatePublicHolidayCalendarRequest
    >(`${this.BASE_PATH}/${id}`, body);
  }

  public async rename(
    id: string,
    body: RenamePublicHolidayCalendarRequest
  ): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/rename`,
      body as unknown as Record<string, unknown>
    );
  }

  public async activate(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/activate`
    );
  }

  public async deactivate(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/deactivate`
    );
  }

  public async archive(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/archive`
    );
  }

  public async restore(id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(
      `${this.BASE_PATH}/${id}/unarchive`
    );
  }

  public async getDeleteImpact(id: string): Promise<PublicHolidayCalendarDeleteImpact> {
    return hrisApiClient.get<PublicHolidayCalendarDeleteImpact>(`${this.BASE_PATH}/${id}/delete-impact`);
  }

  public async delete(id: string): Promise<void> {
    return hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/delete`);
  }

  public async duplicate(id: string, name?: string): Promise<CreateResponse> {
    return hrisApiClient.post<CreateResponse>(
      `${this.BASE_PATH}/${id}/duplicate`,
      { name: name ?? null } as unknown as Record<string, unknown>
    );
  }

  /** Materialises one year from the calendar's provider. */
  public async fillYear(id: string, year: number): Promise<PublicHolidayYearFillResult> {
    return hrisApiClient.post<PublicHolidayYearFillResult>(
      `${this.BASE_PATH}/${id}/years/${year}/fill`
    );
  }

  /** Writes what the provider reported into the year, and re-prices the leave under the moved days. */
  public async applyDrift(driftId: string): Promise<PublicHolidayDriftApplyResult> {
    return hrisApiClient.post<PublicHolidayDriftApplyResult>(`/public-holiday-drifts/${driftId}/apply`);
  }

  /** Declines it; the same difference is not announced again. */
  public async dismissDrift(driftId: string): Promise<void> {
    return hrisApiClient.post<void>(`/public-holiday-drifts/${driftId}/dismiss`);
  }

  public async exportCalendars(format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiClient.fetch(`${this.BASE_PATH}/export?format=${format}`);
  }

  public async exportCalendar(id: string, format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiClient.fetch(`${this.BASE_PATH}/${id}/export?format=${format}`);
  }
}

export const hrisApiPublicHolidayCalendarsClient =
  new HrisApiPublicHolidayCalendarsClient();
