import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { CreateResponse } from "@/api/models/misc";
import type {
  CalendarChoice,
  CalendarChoices,
  CalendarHolders,
  CalendarRemoval,
  HolidayCalendar,
  HolidayCalendarIcon,
  HolidayWayPreview,
  HolidayWaySettings,
  PersonHolidayCalendar,
  SaveHolidayWay,
  WeekendRule,
} from "@/models/publicHolidays/holidayCalendars";

export type CreateHolidayCalendarRequest = {
  name: string;
  icon: HolidayCalendarIcon | null;
  /** `null` starts empty. */
  startFrom: CalendarChoice | null;
};
export type CopyHolidayCalendarRequest = { name: string; moveEveryone: boolean };
/** A field left out keeps its value. */
export type UpdateHolidayCalendarRequest = {
  name?: string;
  icon?: HolidayCalendarIcon;
  weekendRule?: WeekendRule;
  /** 0 for ever. */
  version: number;
};
export type CalendarPlace = { countryCode: string; regionCode?: string | null };

type Body = Record<string, unknown>;

export class HrisApiPublicHolidayCalendarsClient {
  private readonly BASE_PATH = "/public-holiday-calendars";

  public list = () => hrisApiClient.get<HolidayCalendar[]>(this.BASE_PATH);

  public getById = (id: string) => hrisApiClient.get<HolidayCalendar>(`${this.BASE_PATH}/${id}`);

  public choices = () => hrisApiClient.get<CalendarChoices>(`${this.BASE_PATH}/choices`);

  public addCountries = (places: CalendarPlace[]) =>
    hrisApiClient.post<string[]>(`${this.BASE_PATH}/countries`, { places });

  public create = (body: CreateHolidayCalendarRequest) =>
    hrisApiClient.post<CreateResponse>(this.BASE_PATH, body as unknown as Body);

  public copy = (id: string, body: CopyHolidayCalendarRequest) =>
    hrisApiClient.post<CreateResponse>(`${this.BASE_PATH}/${id}/copy`, body as unknown as Body);

  public update = (id: string, body: UpdateHolidayCalendarRequest) =>
    hrisApiClient.patch<void, UpdateHolidayCalendarRequest>(`${this.BASE_PATH}/${id}`, body);

  public removal = (id: string) => hrisApiClient.get<CalendarRemoval>(`${this.BASE_PATH}/${id}/removal`);

  public holders = (id: string) => hrisApiClient.get<CalendarHolders>(`${this.BASE_PATH}/${id}/people`);

  public ofOffice = (officeId: string) => hrisApiClient.get<CalendarChoice>(`${this.BASE_PATH}/offices/${officeId}`);

  public way = () => hrisApiClient.get<HolidayWaySettings>(`${this.BASE_PATH}/way`);

  public previewWay = (body: SaveHolidayWay) =>
    hrisApiClient.post<HolidayWayPreview>(`${this.BASE_PATH}/way/preview`, body as unknown as Body);

  public saveWay = (body: SaveHolidayWay) => hrisApiClient.put<void, SaveHolidayWay>(`${this.BASE_PATH}/way`, body);

  public askForAddress = (personIds: string[]) =>
    hrisApiClient.post<void>(`${this.BASE_PATH}/ask-for-address`, { personIds });

  public ofPerson = (userId: string) =>
    hrisApiClient.get<PersonHolidayCalendar>(`/users/${userId}/holiday-calendar`);

  public setPerson = (userId: string, choice: CalendarChoice) =>
    hrisApiClient.put<void, CalendarChoice>(`/users/${userId}/holiday-calendar`, choice);

  public exportCalendars = (format: "csv" | "xlsx"): Promise<Response> =>
    hrisApiClient.fetch(`${this.BASE_PATH}/export?format=${format}`);

  public exportCalendar = (id: string, format: "csv" | "xlsx"): Promise<Response> =>
    hrisApiClient.fetch(`${this.BASE_PATH}/${id}/export?format=${format}`);
}

export const hrisApiPublicHolidayCalendarsClient = new HrisApiPublicHolidayCalendarsClient();
