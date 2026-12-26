import { ForbiddenError } from "@/components/clients/exceptions";
import { PublicHolidayDayPart, PublicHolidayType } from "@/api/modules/publicHolidays/holidays/dto";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import type { UserPublicHoliday } from "@/models/publicHolidays/userHoliday";
import { partialMock } from "@/test/types";

const listCalendars = jest.fn();
const listHolidays = jest.fn();
const listByUserId = jest.fn();
jest.mock("@/api/modules/publicHolidays/calendars/services", () => ({
  hrisPublicHolidayCalendarsService: { list: (...args: unknown[]) => listCalendars(...args) },
}));
jest.mock("@/api/modules/publicHolidays/holidays/services", () => ({
  hrisPublicHolidaysService: { list: (...args: unknown[]) => listHolidays(...args) },
}));
jest.mock("@/api/modules/publicHolidays/userHolidays/services", () => ({
  hrisUserPublicHolidaysService: { listByUserId: (...args: unknown[]) => listByUserId(...args) },
}));

import { NOT_VISIBLE } from "../operation";
import { runOperation } from "../registry";

const PL = "11111111-1111-4111-8111-111111111111";
const DE = "22222222-2222-4222-8222-222222222222";
const PERSON = "44444444-4444-4444-8444-444444444444";

const calendar = (id: string, name: string) => partialMock<HolidayCalendar>({ id, name });

const holiday = (calendarId: string, name: string, holidayDate: string, observedDate: string | null = null) =>
  partialMock<PublicHoliday>({
    id: `${calendarId}-${holidayDate}`,
    calendarId,
    calendarYear: 2026,
    name,
    holidayDate,
    endDate: observedDate ?? holidayDate,
    observedDate,
    dayPart: PublicHolidayDayPart.FullDay,
    type: PublicHolidayType.Public,
  });

describe("list_public_holidays", () => {
  beforeEach(() => {
    listCalendars.mockReset();
    listHolidays.mockReset();
    listByUserId.mockReset();
  });

  it("reads every calendar of the year when none is named, each day with its calendar's name", async () => {
    listCalendars.mockResolvedValue([calendar(PL, "Poland"), calendar(DE, "Germany")]);
    listHolidays.mockImplementation(async (id: string) =>
      id === PL ? [holiday(PL, "Constitution Day", "2026-05-03", "2026-05-04")] : [holiday(DE, "Labour Day", "2026-05-01")],
    );
    const result = (await runOperation("mcp", "list_public_holidays", { year: 2026 })) as {
      calendars: unknown[];
      holidays: { items: Record<string, unknown>[]; total: number };
    };
    expect(listHolidays).toHaveBeenCalledTimes(2);
    expect(listHolidays).toHaveBeenCalledWith(PL, 2026);
    expect(result.calendars).toEqual([
      { id: PL, name: "Poland" },
      { id: DE, name: "Germany" },
    ]);
    expect(result.holidays.total).toBe(2);
    expect(result.holidays.items[0]).toMatchObject({ name: "Labour Day", calendarName: "Germany", nominalDate: null });
    expect(result.holidays.items[1]).toMatchObject({
      name: "Constitution Day",
      date: "2026-05-04",
      nominalDate: "2026-05-03",
      calendarName: "Poland",
    });
  });

  it("reads one calendar's days even when the list of calendars is not the reader's, with the name withheld", async () => {
    listCalendars.mockRejectedValue(new ForbiddenError("Access denied", { status: 403, code: "E00403" }));
    listHolidays.mockResolvedValue([holiday(PL, "Constitution Day", "2026-05-03")]);
    const result = (await runOperation("mcp", "list_public_holidays", { year: 2026, calendarId: PL })) as {
      items: Record<string, unknown>[];
    };
    expect(result.items[0]).toMatchObject({ calendarId: PL, calendarName: NOT_VISIBLE });
  });

  it("reads a person's holidays from their own calendar", async () => {
    listByUserId.mockResolvedValue([
      partialMock<UserPublicHoliday>({
        name: "Labour Day",
        holidayDate: "2026-05-01",
        endDate: "2026-05-01",
        nominalDate: null,
        dayPart: PublicHolidayDayPart.FullDay,
        calendarId: DE,
        calendarName: null,
        companyDay: false,
      }),
      partialMock<UserPublicHoliday>({
        name: "Company day",
        holidayDate: "2026-12-24",
        endDate: "2026-12-24",
        nominalDate: null,
        dayPart: PublicHolidayDayPart.FullDay,
        calendarId: null,
        calendarName: null,
        companyDay: true,
      }),
    ]);
    const result = (await runOperation("mcp", "list_public_holidays", { year: 2026, personId: PERSON })) as {
      items: Record<string, unknown>[];
    };
    expect(listByUserId).toHaveBeenCalledWith(PERSON, 2026);
    expect(result.items[0]).toMatchObject({ calendarId: DE, calendarName: NOT_VISIBLE });
    expect(result.items[1]).toMatchObject({ companyDay: true, calendarName: null });
  });

  it("answers a refusal of the calendars, when they frame the answer, as a result", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    listCalendars.mockRejectedValue(new ForbiddenError("Access denied", { status: 403, code: "E00403" }));
    expect(await runOperation("mcp", "list_public_holidays", { year: 2026 })).toMatchObject({ error: { code: "E00403" } });
  });

  it("says it could not look, not that the name is withheld, when the calendars fail to load", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    listCalendars.mockRejectedValue(new Error("down"));
    listHolidays.mockResolvedValue([holiday(PL, "Constitution Day", "2026-05-03")]);
    const result = await runOperation("mcp", "list_public_holidays", { year: 2026, calendarId: PL }).catch(() => ({ error: {} }));
    expect(result).toHaveProperty("error");
    expect(result).not.toHaveProperty("items");
  });

  it("refuses a calendar and a person together", async () => {
    expect(await runOperation("mcp", "list_public_holidays", { year: 2026, calendarId: PL, personId: PERSON })).toMatchObject({
      error: { code: "INVALID_ARGUMENTS" },
    });
  });

  it("never ends a holiday before the day it is taken on", async () => {
    listCalendars.mockResolvedValue([calendar(PL, "Poland")]);
    listHolidays.mockResolvedValue([{ ...holiday(PL, "Constitution Day", "2026-05-03", "2026-05-04"), endDate: "2026-05-03" }]);
    const result = (await runOperation("mcp", "list_public_holidays", { year: 2026, calendarId: PL })) as { items: unknown[] };
    expect(result.items[0]).toMatchObject({ date: "2026-05-04", endDate: null });
  });
});
