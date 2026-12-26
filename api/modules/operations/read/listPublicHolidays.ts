import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import { hrisPublicHolidaysService } from "@/api/modules/publicHolidays/holidays/services";
import { hrisUserPublicHolidaysService } from "@/api/modules/publicHolidays/userHolidays/services";
import { ForbiddenError } from "@/components/clients/exceptions";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import { cut, NOT_VISIBLE, type Operation } from "../operation";

type Args = { year: number; calendarId?: string; personId?: string };

/** Reading the calendars is a right of its own; a reader without it still reads the days, with the name withheld. */
const calendarList = async (): Promise<HolidayCalendar[] | null> => {
  try {
    return await hrisPublicHolidayCalendarsService.list();
  } catch (error) {
    if (!(error instanceof ForbiddenError)) throw error;
    return null;
  }
};

const dayView = (h: PublicHoliday, calendarName: string) => ({
  name: h.name,
  // The day people are off; the legal date beside it only when the two differ.
  date: h.observedDate ?? h.holidayDate,
  // The period's end is on the legal calendar too: moved past it, the holiday is the day off alone.
  endDate: h.endDate && h.endDate >= (h.observedDate ?? h.holidayDate) ? h.endDate : null,
  nominalDate: h.observedDate ? h.holidayDate : null,
  dayPart: h.dayPart,
  type: h.type,
  calendarId: h.calendarId,
  calendarName,
});

/** The holidays of a year: one calendar's, one person's, or every calendar the company has. */
export const listPublicHolidays: Operation<Args> = {
  name: "list_public_holidays",
  description:
    "Lists the public holidays of a year: of one holiday calendar, of the calendar a person follows, or of every calendar the company has when neither is given. A person's days include the company's own days off, marked companyDay, which belong to no calendar.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: {
      year: { type: "integer", minimum: 2000, maximum: 2100 },
      calendarId: { type: "string", format: "uuid", description: "A holiday calendar." },
      personId: { type: "string", format: "uuid", description: "The person whose holidays to list." },
    },
    required: ["year"],
    additionalProperties: false,
  },
  handler: async ({ year, calendarId, personId }) => {
    if (calendarId && personId) {
      return { error: { code: "INVALID_ARGUMENTS", message: "Give a calendar or a person, not both." } };
    }
    if (personId) {
      const days = await hrisUserPublicHolidaysService.listByUserId(personId, year);
      return cut(
        days.map((d) => ({
          name: d.name,
          date: d.holidayDate,
          endDate: d.endDate,
          nominalDate: d.nominalDate,
          dayPart: d.dayPart,
          calendarId: d.calendarId,
          calendarName: d.companyDay ? null : (d.calendarName ?? NOT_VISIBLE),
          companyDay: d.companyDay,
        })),
      );
    }
    const calendars = await calendarList();
    const nameOf = (id: string) => calendars?.find((c) => c.id === id)?.name ?? NOT_VISIBLE;
    if (calendarId) {
      const days = await hrisPublicHolidaysService.list(calendarId, year);
      return cut(days.map((h) => dayView(h, nameOf(h.calendarId))));
    }
    // Without a calendar the list of calendars is the answer's frame, so its refusal is the answer.
    const all = calendars ?? (await hrisPublicHolidayCalendarsService.list());
    const perCalendar = await Promise.all(all.map((c) => hrisPublicHolidaysService.list(c.id, year)));
    const days = perCalendar.flat().sort((a, b) => (a.observedDate ?? a.holidayDate).localeCompare(b.observedDate ?? b.holidayDate));
    return {
      calendars: all.map((c) => ({ id: c.id, name: c.name })),
      holidays: cut(days.map((h) => dayView(h, nameOf(h.calendarId)))),
    };
  },
};
