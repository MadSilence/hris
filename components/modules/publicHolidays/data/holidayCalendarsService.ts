import { internalApiClient } from "@/components/clients/apiClient";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import type {
  CalendarChoice,
  CalendarChoices,
  CalendarHolders,
  CalendarRemoval,
  CompanyDayOffInput,
  CompanyDaysOffYear,
  HolidayCalendar,
  HolidayWayPreview,
  HolidayWaySettings,
  LeaveImpact,
  PersonHolidayCalendar,
  SaveHolidayWay,
} from "@/models/publicHolidays/holidayCalendars";

const BASE = "/public-holiday";

class HolidayCalendarsService {
  public list = () => internalApiClient.get<HolidayCalendar[]>(`${BASE}/calendars`);
  public getById = (id: string) => internalApiClient.get<HolidayCalendar>(`${BASE}/calendars/${id}`);
  public choices = () => internalApiClient.get<CalendarChoices>(`${BASE}/choices`);
  public removal = (id: string) => internalApiClient.get<CalendarRemoval>(`${BASE}/calendars/${id}/removal`);
  public holders = (id: string) => internalApiClient.get<CalendarHolders>(`${BASE}/calendars/${id}/people`);
  public holidays = (id: string, year?: number) =>
    internalApiClient.get<PublicHoliday[]>(`${BASE}/calendars/${id}/holidays${year ? `?year=${year}` : ""}`);
  public holidayDeleteImpact = (id: string, holidayId: string) =>
    internalApiClient.get<LeaveImpact>(`${BASE}/calendars/${id}/holidays/${holidayId}/delete-impact`);
  public ofOffice = (officeId: string) => internalApiClient.get<CalendarChoice>(`${BASE}/offices/${officeId}`);
  public way = () => internalApiClient.get<HolidayWaySettings>(`${BASE}/way`);
  public previewWay = (body: SaveHolidayWay) =>
    internalApiClient.query<HolidayWayPreview>(`${BASE}/way/preview`, body as unknown as Record<string, unknown>);
  public companyDaysOff = (year?: number) =>
    internalApiClient.get<CompanyDaysOffYear>(`${BASE}/company-days-off${year ? `?year=${year}` : ""}`);
  public companyDayImpact = (body: CompanyDayOffInput) =>
    internalApiClient.query<LeaveImpact>(`${BASE}/company-days-off/impact`, body as unknown as Record<string, unknown>);
  public companyDayDeleteImpact = (id: string, year: number) =>
    internalApiClient.get<LeaveImpact>(`${BASE}/company-days-off/${id}/delete-impact?year=${year}`);
  public ofPerson = (userId: string) =>
    internalApiClient.get<PersonHolidayCalendar>(`/users/${userId}/holiday-calendar`);
}

export const holidayCalendarsService = new HolidayCalendarsService();
