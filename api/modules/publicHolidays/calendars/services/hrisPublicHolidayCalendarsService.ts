import { hrisApiPublicHolidayCalendarsClient } from "@/api/modules/publicHolidays/calendars/clients";
import type { PublicHolidayCalendarDeleteImpact } from "@/models/publicHolidays/calendar";
import type {
  CreatePublicHolidayCalendarRequest,
  PublicHolidayDriftApplyResult,
  UpdatePublicHolidayCalendarRequest,
  UpdatePublicHolidayCalendarResponse,
  PublicHolidayCalendarVersion,
} from "@/api/modules/publicHolidays/calendars/dto";
import { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import { CreateResponse } from "@/api/models/misc";

export class HrisPublicHolidayCalendarsService {
  public async create(
    body: CreatePublicHolidayCalendarRequest
  ): Promise<CreateResponse> {
    return hrisApiPublicHolidayCalendarsClient.create(body);
  }

  public async list(): Promise<PublicHolidayCalendar[]> {
    return hrisApiPublicHolidayCalendarsClient.list();
  }

  public async getById(id: string): Promise<PublicHolidayCalendar> {
    return hrisApiPublicHolidayCalendarsClient.getById(id);
  }

  public async getDeleteImpact(id: string): Promise<PublicHolidayCalendarDeleteImpact> {
    return hrisApiPublicHolidayCalendarsClient.getDeleteImpact(id);
  }

  public async update(
    id: string,
    body: UpdatePublicHolidayCalendarRequest
  ): Promise<UpdatePublicHolidayCalendarResponse> {
    return hrisApiPublicHolidayCalendarsClient.update(id, body);
  }

  public async activate(id: string, version: number | undefined): Promise<PublicHolidayCalendarVersion> {
    return hrisApiPublicHolidayCalendarsClient.activate(id, version);
  }

  public async deactivate(id: string, version: number | undefined): Promise<PublicHolidayCalendarVersion> {
    return hrisApiPublicHolidayCalendarsClient.deactivate(id, version);
  }

  public async archive(id: string, version: number | undefined): Promise<PublicHolidayCalendarVersion> {
    return hrisApiPublicHolidayCalendarsClient.archive(id, version);
  }

  public async reopenYear(id: string, year: number, version: number | undefined): Promise<PublicHolidayCalendarVersion> {
    return hrisApiPublicHolidayCalendarsClient.reopenYear(id, year, version);
  }

  public async fillYear(id: string, year: number, version: number | undefined) {
    return hrisApiPublicHolidayCalendarsClient.fillYear(id, year, version);
  }

  public async applyDrift(driftId: string, version: number | undefined): Promise<PublicHolidayDriftApplyResult> {
    return hrisApiPublicHolidayCalendarsClient.applyDrift(driftId, version);
  }

  public async dismissDrift(driftId: string, version: number | undefined): Promise<void> {
    return hrisApiPublicHolidayCalendarsClient.dismissDrift(driftId, version);
  }

  public async restore(id: string, version: number | undefined): Promise<PublicHolidayCalendarVersion> {
    return hrisApiPublicHolidayCalendarsClient.restore(id, version);
  }

  public async delete(id: string, version: number | undefined): Promise<void> {
    return hrisApiPublicHolidayCalendarsClient.delete(id, version);
  }

  public async duplicate(id: string, name?: string): Promise<CreateResponse> {
    return hrisApiPublicHolidayCalendarsClient.duplicate(id, name);
  }

  public async exportCalendars(format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiPublicHolidayCalendarsClient.exportCalendars(format);
  }

  public async exportCalendar(id: string, format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiPublicHolidayCalendarsClient.exportCalendar(id, format);
  }
}

export const hrisPublicHolidayCalendarsService =
  new HrisPublicHolidayCalendarsService();
