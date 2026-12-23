import type { CompanyDayOffInput, SaveHolidayWay } from "@/models/publicHolidays/holidayCalendars";

export const PUBLIC_HOLIDAYS_QUERY_KEY = "publicHolidays";

const under = (...parts: unknown[]) => [PUBLIC_HOLIDAYS_QUERY_KEY, ...parts];
/** Outside the module's key: a write must not refetch the numbers of a thing that is just being deleted. */
const impact = (...parts: unknown[]) => ["publicHolidayImpact", ...parts];

export const holidayKeys = {
  calendars: () => under("calendars"),
  calendar: (id: string) => under("calendars", id),
  holidays: (id: string, year?: number) => under("calendars", id, "holidays", ...(year ? [year] : [])),
  holders: (id: string) => under("calendars", id, "people"),
  choices: () => under("choices"),
  way: () => under("way"),
  ofOffice: (officeId: string) => under("office", officeId),
  wayPreview: (body: SaveHolidayWay | null) => impact("way", body),
  companyDaysOff: (year?: number) => under("companyDaysOff", ...(year ? [year] : [])),
  person: (userId: string) => under("person", userId),
  removal: (id: string | null) => impact("calendar", id),
  holidayDeleteImpact: (id: string, holidayId: string | null) => impact("holiday", id, holidayId),
  companyDayImpact: (body: CompanyDayOffInput | null) => impact("companyDay", body),
  companyDayDeleteImpact: (day: { id: string; year: number } | null) => impact("companyDayDelete", day),
};
