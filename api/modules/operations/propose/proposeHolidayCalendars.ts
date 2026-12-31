import { HOLIDAY_WAYS, holidayWayKind } from "@/api/modules/proposals/kinds";
import { LIST_LIMIT, type PropertySchema } from "../operation";
import { proposing } from "./proposing";

const choice = (kinds: readonly string[], description: string): PropertySchema => ({
  type: "object",
  description,
  properties: {
    kind: { type: "string", enum: kinds },
    calendarId: { type: "string", format: "uuid", description: "With CALENDAR: one of the company's calendars, from list_public_holidays." },
    countryCode: { type: "string", maxLength: 2, description: "With COUNTRY: the country's ISO code. Its calendar is added when the company has none." },
    regionCode: { type: "string", maxLength: 16, description: "With COUNTRY: the region's code, such as DE-BY, for its own holidays too." },
  },
  required: ["kind"],
  additionalProperties: false,
});

export const proposeHolidayCalendars = proposing(holidayWayKind, {
  health: "none",
  description:
    "Proposes how the company gives out public holiday calendars, or another calendar for some people, and shows it as a card with everyone whose calendar changes. Nothing changes until the person presses Apply. The way: EVERYONE gives all the company's calendar, BY_OFFICE each office's, BY_COUNTRY that of the country in a person's home address, MIX goes line by line, the upper line first. Leave the way out to keep it. personIds from search_people; what is given to them stays until someone changes it.",
  inputSchema: {
    type: "object",
    properties: {
      way: { type: "string", enum: HOLIDAY_WAYS },
      companyCalendar: choice(["CALENDAR", "COUNTRY"], "The company's calendar, when it changes too."),
      lines: {
        type: "array",
        maxItems: 100,
        description: "For BY_OFFICE and BY_COUNTRY, only the rows that change; for MIX, the whole list, top first.",
        items: {
          type: "object",
          properties: {
            kind: { type: "string", enum: ["OFFICE", "TEAM", "COUNTRY", "EMPLOYMENT_TYPE"] },
            ref: { type: "string", maxLength: 64, description: "The office's or team's id from list_org_units, the country's ISO code, or the employment type." },
            choice: choice(["CALENDAR", "COUNTRY", "COMPANY_CALENDAR", "COUNTRY_THEY_LIVE_IN", "NO_HOLIDAYS"], "What the line gives."),
          },
          required: ["kind", "ref", "choice"],
          additionalProperties: false,
        },
      },
      personIds: { type: "array", items: { type: "string", format: "uuid" }, maxItems: LIST_LIMIT },
      personChoice: choice(["CALENDAR", "COUNTRY", "NO_HOLIDAYS", "USUAL"], "What personIds get; USUAL gives back the calendar they get automatically."),
    },
    additionalProperties: false,
  },
});
