import type { PublicHolidayDayPart, PublicHolidayType } from "@/api/modules/publicHolidays/holidays/dto";

export interface PublicHoliday {
  id: string;
  calendarId: string;
  calendarYear: number;
  /** The nominal, legal date. */
  holidayDate: string;
  endDate: string;
  /** The day people are actually off, when it differs. */
  observedDate: string | null;
  name: string;
  dayPart: PublicHolidayDayPart;
  type: PublicHolidayType;
  version: number;
}
