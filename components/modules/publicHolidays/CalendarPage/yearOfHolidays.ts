import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import { datesOf, type YearDay } from "@/components/modules/publicHolidays/HolidayYear";
import { useOptionalCompanyData } from "@/components/providers/CompanyDataProvider/companyDataContext";
import { DEFAULT_WORKING_DAYS, dateToISO, isoToDate } from "@/lib/date";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";

/** Sunday first, as `Date.getDay()` counts. */
export const WEEKDAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

/** The weekdays the company does not work. */
export const useDaysOffWeek = (): string[] => {
  const working = useOptionalCompanyData()?.company?.workingDays;
  const days = working?.length ? working : DEFAULT_WORKING_DAYS;
  return WEEKDAYS.filter((day) => !days.includes(day));
};

/** A holiday by the days people are off: a moved one keeps its length. */
export const toYearDay = (holiday: PublicHoliday): YearDay => {
  const from = holiday.observedDate ?? holiday.holidayDate;
  const end = isoToDate(from);
  end.setDate(end.getDate() + datesOf(holiday.holidayDate, holiday.endDate).length - 1);
  return {
    id: holiday.id,
    name: holiday.name,
    from,
    to: dateToISO(end),
    half: holiday.dayPart === PublicHolidayDayPart.HalfDay,
    companyDay: false,
    movedFrom: from === holiday.holidayDate ? undefined : holiday.holidayDate,
  };
};

export type YearTotals = {
  /** Holidays, or the days they take when one of them lasts several. */
  count: number;
  inDays: boolean;
  working: number;
  weekends: number;
};

export const isDayOff = (iso: string, daysOffWeek: string[]) => daysOffWeek.includes(WEEKDAYS[isoToDate(iso).getDay()]);

export const totalsOf = (days: YearDay[], daysOffWeek: string[]): YearTotals => {
  const dates = days.flatMap((day) => datesOf(day.from, day.to));
  const weekends = dates.filter((date) => isDayOff(date, daysOffWeek)).length;
  return {
    count: dates.length,
    inDays: dates.length > days.length,
    working: dates.length - weekends,
    weekends,
  };
};
