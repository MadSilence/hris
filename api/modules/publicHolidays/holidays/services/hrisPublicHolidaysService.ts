import { hrisApiPublicHolidaysClient as client } from "@/api/modules/publicHolidays/holidays/clients/hrisApiPublicHolidaysClient";
import type { HolidayInput } from "@/models/publicHolidays/holidayCalendars";

export class HrisPublicHolidaysService {
  public list = (calendarId: string, year?: number) => client.list(calendarId, year);
  public add = (calendarId: string, holidays: HolidayInput[]) => client.add(calendarId, holidays);
  public update = (calendarId: string, holidayId: string, body: HolidayInput & { version: number }) =>
    client.update(calendarId, holidayId, body);
  public deleteImpact = (calendarId: string, holidayId: string) => client.deleteImpact(calendarId, holidayId);
  public delete = (calendarId: string, holidayId: string, version: number) =>
    client.delete(calendarId, holidayId, version);
  public copyLastYear = (calendarId: string, year: number) => client.copyLastYear(calendarId, year);
}

export const hrisPublicHolidaysService = new HrisPublicHolidaysService();
