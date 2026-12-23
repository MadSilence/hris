import type { CalendarChoices, HolidayCalendar, HolidayWaySettings } from "@/models/publicHolidays/holidayCalendars";

const calendar = (id: string, name: string, part: Partial<HolidayCalendar>): HolidayCalendar => ({
  id, name, official: true, icon: null, countryCode: null, regionCode: null, year: 2027, holidayCount: 16,
  peopleCount: 1, next: { date: "2027-02-16", name: "Holiday" }, companyDefault: false, givers: [], addedFor: null,
  weekendRule: "NONE", weekendOnly: null, weekendNote: null, version: 0, ...part,
});

/** A company with two official calendars, one of its own, and three countries. */
export const CALENDARS: HolidayCalendar[] = [
  calendar("lt", "Lithuania", { countryCode: "LT", companyDefault: true }),
  calendar("by", "Germany · Bavaria", { countryCode: "DE", regionCode: "DE-BY", holidayCount: 13 }),
  calendar("acme", "Acme days", { official: false, icon: "BUILDING" }),
];

export const CHOICES: CalendarChoices = {
  own: [{ id: "acme", name: "Acme days", icon: "BUILDING", countryCode: null, regionCode: null }],
  companyCountry: "LT",
  year: 2027,
  countries: [
    { code: "EE", name: "Estonia", holidays: 12, regions: [], added: false, people: 2 },
    {
      code: "DE", name: "Germany", holidays: 9, added: false, people: 1,
      regions: [
        { code: "DE-BY", name: "Bavaria", holidays: 13, added: true },
        { code: "DE-BE", name: "Berlin", holidays: 10, added: false },
      ],
    },
    { code: "LT", name: "Lithuania", holidays: 16, regions: [], added: true, people: 3 },
  ],
};

const row = { decided: true, headquarters: false, regionNeeded: false };

export const SETTINGS: HolidayWaySettings = {
  way: "BY_COUNTRY",
  version: 4,
  companyCalendarId: "lt",
  companyCountry: "LT",
  people: 6,
  offices: [
    { ...row, kind: "OFFICE", ref: "o1", name: "Vilnius office", people: 3, choice: { kind: "CALENDAR", calendarId: "lt" }, headquarters: true },
    { ...row, kind: "OFFICE", ref: "o2", name: "Tallinn office", people: 2, choice: { kind: "COUNTRY", countryCode: "EE" } },
  ],
  withoutOffice: 1,
  countries: [
    { ...row, kind: "COUNTRY", ref: "EE", name: "Estonia", people: 2, choice: { kind: "COUNTRY", countryCode: "EE" }, decided: false },
    { ...row, kind: "COUNTRY", ref: "DE", name: "Germany", people: 1, choice: { kind: "COUNTRY", countryCode: "DE" }, decided: false, regionNeeded: true },
    { ...row, kind: "COUNTRY", ref: "LT", name: "Lithuania", people: 2, choice: { kind: "CALENDAR", calendarId: "acme" } },
  ],
  withoutAddress: [{ id: "p9", name: "Tom Baker", avatarUrl: null, jobName: "Account executive" }],
  cannotAddAddress: [],
  mix: [
    { ...row, kind: "OFFICE", ref: "o1", name: "Vilnius office", people: 3, choice: { kind: "CALENDAR", calendarId: "lt" } },
    { ...row, kind: "TEAM", ref: "t1", name: "Support team", people: 2, choice: { kind: "NO_HOLIDAYS" } },
  ],
  everyoneElse: 1,
  everyoneElseChoice: { kind: "COMPANY_CALENDAR" },
  picked: [{ person: { id: "p1", name: "Anna Bell", avatarUrl: null, jobName: null }, choice: { kind: "CALENDAR", calendarId: "by" } }],
};
