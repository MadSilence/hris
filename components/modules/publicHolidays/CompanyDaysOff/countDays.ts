import { isDayOff } from "@/components/modules/publicHolidays/CalendarPage/yearOfHolidays";
import { datesOf } from "@/components/modules/publicHolidays/HolidayYear";
import type { CompanyDayOff } from "@/models/publicHolidays/holidayCalendars";

/** The year's dates nobody works, each once however many days off cover it, split by the company's week. */
export const countDays = (days: CompanyDayOff[], year: number, daysOffWeek: string[] = []) => {
  const dates = new Set(days.flatMap((day) => datesOf(day.from, day.to)).filter((date) => date.startsWith(`${year}-`)));
  const weekends = [...dates].filter((date) => isDayOff(date, daysOffWeek)).length;
  return { total: dates.size, working: dates.size - weekends, weekends };
};
