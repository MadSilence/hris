import { findDraftOverlaps as findOverlaps } from "./holidayOverlap";
import type { DraftHoliday } from "./PublicHolidayDaysEditor";
import { translatorFor } from "@/test/nextIntl";
import { dateFormatterFor } from "@/lib/date";

const t = translatorFor("timeOff") as unknown as Parameters<typeof findOverlaps>[1];
const format = dateFormatterFor("en", "EUROPEAN");
const findDraftOverlaps = (holidays: DraftHoliday[], tr: typeof t) => findOverlaps(holidays, tr, format);

const draft = (
  localId: string,
  name: string,
  holidayDate: string,
  endDate = "",
): DraftHoliday => ({ localId, name, holidayDate, endDate });

describe("findDraftOverlaps", () => {
  it("finds a span swallowing a single day that starts elsewhere", () => {
    const errors = findDraftOverlaps([
      draft("a", "Summer closure", "2026-08-10", "2026-08-14"),
      draft("b", "Company day", "2026-08-12"),
    ], t);

    expect(Object.keys(errors)).toEqual(["b"]);
    expect(errors.b).toContain("Summer closure");
  });

  it("names the other day's dates as a person reads them, not as the API writes them", () => {
    const errors = findDraftOverlaps([
      draft("a", "Summer closure", "2026-08-10", "2026-08-14"),
      draft("b", "Company day", "2026-08-12"),
    ], t);

    expect(errors.b).toContain("10 Aug 2026 – 14 Aug 2026");
    expect(errors.b).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it("finds two days on the same date", () => {
    const errors = findDraftOverlaps([
      draft("a", "Labour Day", "2026-05-01"),
      draft("b", "May Day", "2026-05-01"),
    ], t);

    expect(errors).toHaveProperty("b");
  });

  it("treats touching spans as fine", () => {
    const errors = findDraftOverlaps([
      draft("a", "Summer closure", "2026-08-10", "2026-08-14"),
      draft("b", "Company day", "2026-08-15"),
    ], t);

    expect(errors).toEqual({});
  });

  it("treats an empty end date as the same day", () => {
    const errors = findDraftOverlaps([
      draft("a", "New Year", "2026-01-01"),
      draft("b", "Second day", "2026-01-02"),
    ], t);

    expect(errors).toEqual({});
  });

  it("reports every day a long span covers, not just the first", () => {
    const errors = findDraftOverlaps([
      draft("a", "Summer closure", "2026-08-10", "2026-08-20"),
      draft("b", "Day one", "2026-08-12"),
      draft("c", "Day two", "2026-08-18"),
    ], t);

    expect(Object.keys(errors).sort()).toEqual(["b", "c"]);
  });

  it("does not depend on the order rows were added in", () => {
    const errors = findDraftOverlaps([
      draft("b", "Company day", "2026-08-12"),
      draft("a", "Summer closure", "2026-08-10", "2026-08-14"),
    ], t);

    expect(Object.keys(errors)).toEqual(["b"]);
  });

  it("ignores rows without a date, which have their own error", () => {
    const errors = findDraftOverlaps([draft("a", "", ""), draft("b", "New Year", "2026-01-01")], t);

    expect(errors).toEqual({});
  });

  it("ignores a backwards end date, which has its own error", () => {
    const errors = findDraftOverlaps([
      draft("a", "Broken", "2026-08-10", "2026-08-01"),
      draft("b", "Company day", "2026-08-05"),
    ], t);

    expect(errors).toEqual({});
  });
});
