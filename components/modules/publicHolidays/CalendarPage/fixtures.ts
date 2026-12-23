import { PublicHolidayDayPart, PublicHolidayType } from "@/api/modules/publicHolidays/holidays/dto";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import type { CalendarHolder, HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";

/** For the tests of this folder. */
export const aCalendar = (part: Partial<HolidayCalendar> = {}): HolidayCalendar => ({
  id: "cal", name: "Support team", official: false, icon: "CALENDAR", countryCode: null, regionCode: null,
  year: 2027, holidayCount: 1, peopleCount: 4, next: null, companyDefault: false, givers: [], addedFor: null,
  weekendRule: "NONE", weekendOnly: null, weekendNote: null, version: 3, ...part,
});

export const aHoliday = (part: Partial<PublicHoliday> = {}): PublicHoliday => ({
  id: "h1", calendarId: "cal", calendarYear: 2027, holidayDate: "2027-06-24", endDate: "2027-06-24", observedDate: null,
  name: "Midsummer", dayPart: PublicHolidayDayPart.FullDay, type: Object.values(PublicHolidayType)[0], version: 7, ...part,
});

export const aHolder = (id: string, name: string, part: Partial<CalendarHolder> = {}): CalendarHolder => ({
  person: { id, name, avatarUrl: null, jobName: null }, givenBy: "COUNTRY", place: null, since: "2025-03-03", ...part,
});
