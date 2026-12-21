import { toReplaceYearItems, validateDraftCalendar as validate } from "./draftCalendar";
import type { DraftHoliday } from "./PublicHolidayDaysEditor";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import { translatorFor } from "@/test/nextIntl";
import { dateFormatterFor } from "@/lib/date";

const t = translatorFor("timeOff") as unknown as Parameters<typeof validate>[2];
const validateDraftCalendar = (name: string, holidays: DraftHoliday[]) =>
  validate(name, holidays, t, dateFormatterFor("en", "EUROPEAN"));

const draft = (over: Partial<DraftHoliday> & { localId: string }): DraftHoliday => ({
  name: "Labour Day",
  holidayDate: "2026-05-01",
  endDate: "",
  ...over,
});

describe("validateDraftCalendar", () => {
  it("passes a named calendar with one well-formed day", () => {
    expect(validateDraftCalendar("Poland", [draft({ localId: "a" })])).toEqual({
      valid: true,
      nameError: "",
      generalError: "",
      holidayErrors: {},
    });
  });

  it("asks for a name and for at least one day", () => {
    const result = validateDraftCalendar("  ", []);

    expect(result.valid).toBe(false);
    expect(result.nameError).toBeTruthy();
    expect(result.generalError).toBeTruthy();
  });

  it("puts each row's problem on its own field", () => {
    const result = validateDraftCalendar("Poland", [
      draft({ localId: "a", name: "" }),
      draft({ localId: "b", holidayDate: "" }),
      draft({ localId: "c", holidayDate: "2026-08-10", endDate: "2026-08-01" }),
    ]);

    expect(result.valid).toBe(false);
    expect(Object.keys(result.holidayErrors.a)).toEqual(["name"]);
    expect(Object.keys(result.holidayErrors.b)).toEqual(["holidayDate"]);
    expect(Object.keys(result.holidayErrors.c)).toEqual(["endDate"]);
  });

  it("refuses a day another span already covers", () => {
    const result = validateDraftCalendar("Poland", [
      draft({ localId: "a", name: "Summer closure", holidayDate: "2026-08-10", endDate: "2026-08-14" }),
      draft({ localId: "b", name: "Company day", holidayDate: "2026-08-12" }),
    ]);

    expect(result.valid).toBe(false);
    expect(result.holidayErrors.b.holidayDate).toContain("Summer closure");
  });
});

describe("toReplaceYearItems", () => {
  it("keeps the drafts' order, trims names and reads a blank end as the same day", () => {
    expect(
      toReplaceYearItems([
        draft({ localId: "a", id: "h1", name: " New Year ", holidayDate: "2026-01-01" }),
        draft({
          localId: "b",
          name: "Christmas",
          holidayDate: "2026-12-24",
          endDate: "2026-12-26",
          dayPart: PublicHolidayDayPart.HalfDay,
          sourceEventId: "src-1",
        }),
      ]),
    ).toEqual([
      { id: "h1", name: "New Year", holidayDate: "2026-01-01", endDate: "2026-01-01", dayPart: undefined, sourceEventId: null },
      {
        id: null,
        name: "Christmas",
        holidayDate: "2026-12-24",
        endDate: "2026-12-26",
        dayPart: PublicHolidayDayPart.HalfDay,
        sourceEventId: "src-1",
      },
    ]);
  });
});
