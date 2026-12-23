import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import type { HolidayInput, LeaveImpact } from "@/models/publicHolidays/holidayCalendars";

export class HrisApiPublicHolidaysClient {
  private readonly path = (calendarId: string) => `/public-holiday-calendars/${calendarId}`;

  public list = (calendarId: string, year?: number) =>
    hrisApiClient.get<PublicHoliday[]>(`${this.path(calendarId)}/holidays${year ? `?year=${year}` : ""}`);

  public add = (calendarId: string, holidays: HolidayInput[]) =>
    hrisApiClient.post<void>(`${this.path(calendarId)}/holidays`, { holidays });

  public update = (calendarId: string, holidayId: string, body: HolidayInput & { version: number }) =>
    hrisApiClient.patch<void, HolidayInput & { version: number }>(
      `${this.path(calendarId)}/holidays/${holidayId}`,
      body,
    );

  public deleteImpact = (calendarId: string, holidayId: string) =>
    hrisApiClient.get<LeaveImpact>(`${this.path(calendarId)}/holidays/${holidayId}/delete-impact`);

  public delete = (calendarId: string, holidayId: string, version: number) =>
    hrisApiClient.post<void>(`${this.path(calendarId)}/holidays/${holidayId}/delete`, { version });

  /** Fills an empty year with the names and dates of the year before. */
  public copyLastYear = (calendarId: string, year: number) =>
    hrisApiClient.post<void>(`${this.path(calendarId)}/years/${year}/copy-last`);
}

export const hrisApiPublicHolidaysClient = new HrisApiPublicHolidaysClient();
