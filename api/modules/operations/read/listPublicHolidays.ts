import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import { hrisPublicHolidaysService } from "@/api/modules/publicHolidays/holidays/services";
import { hrisUserPublicHolidaysService } from "@/api/modules/publicHolidays/userHolidays/services";
import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import { cut, NOT_VISIBLE, type Operation } from "../operation";

type Args = { year: number; calendarId?: string; personId?: string };

/** Reading the calendars is a right of its own; a reader without it still reads the days, with the name withheld. */
const calendarList = async (): Promise<PublicHolidayCalendar[] | null> => {
  try {
    return await hrisPublicHolidayCalendarsService.list();
  } catch {
    return null;
  }
};

const dayView = (h: PublicHoliday, calendarName: string) => ({
  name: h.name,
  // The day people are off; the legal date beside it only when the two differ.
  date: h.observedDate ?? h.holidayDate,
  endDate: h.endDate,
  nominalDate: h.observedDate ? h.holidayDate : null,
  dayPart: h.dayPart,
  type: h.type,
  calendarId: h.calendarId,
  calendarName,
});

/** The holidays of a year: one calendar's, one person's, or every calendar in use. */
export const listPublicHolidays: Operation<Args> = {
  name: "list_public_holidays",
  description:
    "Lists the public holidays of a year: of one holiday calendar, of the calendar a person follows, or of every active calendar when neither is given.",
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
          calendarName: d.calendarName ?? NOT_VISIBLE,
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
    const active = all.filter((c) => c.status === PublicHolidayCalendarStatus.Active);
    const perCalendar = await Promise.all(active.map((c) => hrisPublicHolidaysService.list(c.id, year)));
    const days = perCalendar.flat().sort((a, b) => (a.observedDate ?? a.holidayDate).localeCompare(b.observedDate ?? b.holidayDate));
    return {
      calendars: active.map((c) => ({ id: c.id, name: c.name })),
      holidays: cut(days.map((h) => dayView(h, nameOf(h.calendarId)))),
    };
  },
};
