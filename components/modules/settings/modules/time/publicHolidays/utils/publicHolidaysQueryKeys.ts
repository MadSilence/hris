export const PUBLIC_HOLIDAYS_QUERY_KEY = "publicHolidays";

export const getPublicHolidayCalendarsQueryKey = () => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "calendars",
];

export const getPublicHolidayCalendarQueryKey = (calendarId: string) => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "calendars",
  calendarId,
];

export const getPublicHolidaysQueryKey = (calendarId: string, year?: number) => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "calendars",
  calendarId,
  "holidays",
  ...(year ? [year] : []),
];

export const getPublicHolidayTemplatesQueryKey = () => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "templates",
];

export const getPublicHolidayTemplateQueryKey = (templateId: string) => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "templates",
  templateId,
];

export const getPublicHolidayTemplatePreviewQueryKey = (
  templateId: string,
  year: number,
  regionCode?: string | null
) => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "templates",
  templateId,
  "preview",
  year,
  regionCode ?? "national",
];

export const getPublicHolidayTemplateRegionsQueryKey = (
  templateId: string,
  year: number
) => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "templates",
  templateId,
  "regions",
  year,
];

/** Under the calendar, so invalidating every holiday query refreshes the overrides with the days. */
export const getPublicHolidayOverridesQueryKey = (calendarId: string, year?: number) => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "calendars",
  calendarId,
  "overrides",
  ...(year ? [year] : []),
];

/** What deleting a calendar takes with it. Outside the module's key: a write must not refetch it for a calendar just deleted. */
export const getPublicHolidayCalendarDeleteImpactQueryKey = (calendarId: string | null) => [
  "PUBLIC_HOLIDAY_CALENDAR_DELETE_IMPACT",
  calendarId,
];

/**
 * The Holiday Calendar field of an office, a legal entity or the company default. Under the module's key,
 * so a change to a calendar refreshes the field's name with it.
 */
export const getHolidayCalendarBindingQueryKey = (kind: string, refId: string | null) => [
  PUBLIC_HOLIDAYS_QUERY_KEY,
  "bindings",
  kind,
  refId ?? "company",
];
