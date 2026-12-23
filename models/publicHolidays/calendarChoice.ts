import type { CalendarChoice } from "./holidayCalendars";

/** The choice without its empty parts, so two spellings of one choice compare and save the same. */
export const tidyChoice = ({ kind, calendarId, countryCode, regionCode }: CalendarChoice): CalendarChoice => ({
  kind,
  ...(calendarId && { calendarId }),
  ...(countryCode && { countryCode }),
  ...(regionCode && { regionCode }),
});

export const sameChoice = (a: CalendarChoice | null, b: CalendarChoice | null): boolean =>
  JSON.stringify(a && tidyChoice(a)) === JSON.stringify(b && tidyChoice(b));
