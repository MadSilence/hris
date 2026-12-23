import {
  hrisApiPublicHolidayCalendarsClient as client,
  type CalendarPlace,
  type CopyHolidayCalendarRequest,
  type CreateHolidayCalendarRequest,
  type UpdateHolidayCalendarRequest,
} from "@/api/modules/publicHolidays/calendars/clients/hrisApiPublicHolidayCalendarsClient";
import type { CalendarChoice, SaveHolidayWay } from "@/models/publicHolidays/holidayCalendars";

export class HrisPublicHolidayCalendarsService {
  public list = () => client.list();
  public getById = (id: string) => client.getById(id);
  public choices = () => client.choices();
  public addCountries = (places: CalendarPlace[]) => client.addCountries(places);
  public create = (body: CreateHolidayCalendarRequest) => client.create(body);
  public copy = (id: string, body: CopyHolidayCalendarRequest) => client.copy(id, body);
  public update = (id: string, body: UpdateHolidayCalendarRequest) => client.update(id, body);
  public removal = (id: string) => client.removal(id);
  public holders = (id: string) => client.holders(id);
  public ofOffice = (officeId: string) => client.ofOffice(officeId);
  public way = () => client.way();
  public previewWay = (body: SaveHolidayWay) => client.previewWay(body);
  public saveWay = (body: SaveHolidayWay) => client.saveWay(body);
  public askForAddress = (personIds: string[]) => client.askForAddress(personIds);
  public ofPerson = (userId: string) => client.ofPerson(userId);
  public setPerson = (userId: string, choice: CalendarChoice) => client.setPerson(userId, choice);
  public exportCalendars = (format: "csv" | "xlsx") => client.exportCalendars(format);
  public exportCalendar = (id: string, format: "csv" | "xlsx") => client.exportCalendar(id, format);
}

export const hrisPublicHolidayCalendarsService = new HrisPublicHolidayCalendarsService();
