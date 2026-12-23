import type { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";

/** How the company gives out holiday calendars; `null` until somebody picks one. */
export type HolidayWay = "EVERYONE" | "BY_OFFICE" | "BY_COUNTRY" | "MIX";
export type HolidayLineKind = "OFFICE" | "TEAM" | "COUNTRY" | "EMPLOYMENT_TYPE";
export type HolidayGivenBy = "COMPANY" | "OFFICE" | "TEAM" | "COUNTRY" | "EMPLOYMENT_TYPE";
export type WeekendRule =
  | "NONE"
  | "NEXT_WORKING_DAY"
  | "PREVIOUS_WORKING_DAY"
  | "NEAREST_WORKING_DAY"
  | "MANUAL_COMPENSATION";
export const HOLIDAY_CALENDAR_ICONS = [
  "CALENDAR", "STAR", "GLOBE", "SUN", "FLAG", "GIFT", "PLANE", "BRIEFCASE", "BUILDING", "PEOPLE",
] as const;
export type HolidayCalendarIcon = (typeof HOLIDAY_CALENDAR_ICONS)[number];

/** What a calendar field holds. `COUNTRY` adds the country's calendar when the company does not have it yet. */
export type CalendarChoice = {
  kind: "CALENDAR" | "COUNTRY" | "COMPANY_CALENDAR" | "COUNTRY_THEY_LIVE_IN" | "NO_HOLIDAYS" | "USUAL";
  calendarId?: string | null;
  countryCode?: string | null;
  regionCode?: string | null;
};

export type CalendarRef = {
  id: string;
  name: string;
  /** `null` for a country's calendar, which shows its flag. */
  icon: HolidayCalendarIcon | null;
  countryCode: string | null;
  regionCode: string | null;
};

/** Where a calendar's people get it from; `by: null` is "picked by hand". */
export type CalendarGiver = { by: HolidayGivenBy | null; ref: string | null; name: string | null; people: number };

export interface HolidayCalendar {
  id: string;
  name: string;
  /** A country's calendar; `false` for one the company made. */
  official: boolean;
  icon: HolidayCalendarIcon | null;
  countryCode: string | null;
  regionCode: string | null;
  /** The company's current year, which `holidayCount` counts. */
  year: number;
  holidayCount: number;
  /** `null` for a reader who may not change calendars. */
  peopleCount: number | null;
  next: { date: string; name: string } | null;
  companyDefault: boolean;
  givers: CalendarGiver[];
  /** Whose new country brought the calendar in, while that is recent. */
  addedFor: string | null;
  weekendRule: WeekendRule;
  /** The rule holds only for a holiday on this weekday. */
  weekendOnly: string | null;
  weekendNote: string | null;
  /** How many months a day given for a holiday on a day off can be taken; `null` for ever. */
  version: number;
}

export type RegionOption = { code: string; name: string; holidays: number; added: boolean };
export type CountryOption = {
  code: string;
  name: string;
  holidays: number;
  regions: RegionOption[];
  added: boolean;
  /** How many of the company's people live there. */
  people: number;
};
export type CalendarChoices = {
  own: CalendarRef[];
  companyCountry: string | null;
  countries: CountryOption[];
  year: number;
};

export type CalendarRemoval = {
  /** Why the calendar stays; `null` when it can go. */
  keeps: "COMPANY_CALENDAR" | "COUNTRY_IN_USE" | null;
  people: number;
  holidays: number;
  companyCalendar: string | null;
};

export type HolidayPerson = { id: string; name: string; avatarUrl: string | null; jobName: string | null };
export type CalendarHolder = {
  person: HolidayPerson;
  /** `null` when it was picked by hand. */
  givenBy: HolidayGivenBy | null;
  /** `null` for a country the reader may not know: where somebody lives is in their home address. */
  place: string | null;
  since: string | null;
};
export type CalendarHolders = { people: CalendarHolder[]; hidden: number };

export type HolidayWayRow = {
  kind: HolidayLineKind;
  ref: string;
  name: string;
  people: number;
  choice: CalendarChoice;
  /** The row is saved as it stands, not proposed. */
  decided: boolean;
  headquarters: boolean;
  regionNeeded: boolean;
};
export type HolidayWaySettings = {
  way: HolidayWay | null;
  version: number;
  companyCalendarId: string | null;
  companyCountry: string | null;
  people: number;
  offices: HolidayWayRow[];
  withoutOffice: number;
  countries: HolidayWayRow[];
  withoutAddress: HolidayPerson[];
  /** Those of `withoutAddress` who may not edit their own address, so are not asked for it. */
  cannotAddAddress: string[];
  mix: HolidayWayRow[];
  everyoneElse: number;
  /** What the mix gives whoever no line of it reaches. */
  everyoneElseChoice: CalendarChoice;
  picked: { person: HolidayPerson; choice: CalendarChoice }[];
};
export type SaveHolidayWay = {
  way: HolidayWay;
  /** Left out, the company's calendar stays. */
  companyCalendar?: CalendarChoice | null;
  /** The rows of `way`, top first. */
  lines: { kind: HolidayLineKind; ref: string; choice: CalendarChoice }[];
  /** The mix's last row; left out, the company's calendar. */
  everyoneElse?: CalendarChoice;
  /** Only people whose calendar changes by hand; `USUAL` takes the hand-picked one away. */
  picked: { personId: string; choice: CalendarChoice }[];
  version: number;
};
export type HolidayWayPreview = {
  changing: number;
  /** A `null` name is "No public holidays". */
  moves: { person: HolidayPerson; from: string | null; to: string | null }[];
  addedCalendars: string[];
  pickedByHand: number;
  withoutAddress: number;
  companyCalendarName: string | null;
  /** Who each line of the request reaches, in its order. */
  linePeople: number[];
  everyoneElse: number;
};

export type HolidayInput = { name: string; from: string; to?: string | null; dayPart: PublicHolidayDayPart };
export type LeaveImpact = { people: number; peopleWithLeave: number; days: number };

export type CompanyDayOff = {
  id: string;
  name: string;
  from: string;
  to: string;
  dayPart: PublicHolidayDayPart;
  repeatsYearly: boolean;
  version: number;
};
export type CompanyDaysOffYear = {
  year: number;
  currentYear: number;
  days: CompanyDayOff[];
  people: number;
  next: CompanyDayOff | null;
};
export type CompanyDayOffInput = {
  name: string;
  from: string;
  to: string;
  dayPart: PublicHolidayDayPart;
  repeatsYearly: boolean;
  /** On an edit: the year whose date the form showed. That year and later ones change. */
  year?: number;
  version?: number;
};

export type PersonHolidayCalendar = {
  /** `null` with `noHolidays`: none; `null` without it: the company has no calendar. */
  calendar: CalendarRef | null;
  noHolidays: boolean;
  byHand: boolean;
  usual: CalendarRef | null;
  usualGivenBy: HolidayGivenBy | null;
  usualPlace: string | null;
};
