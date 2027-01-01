import type { ReportDefinition } from "@/api/modules/reports/dto";
import { asOfDate, periodOf } from "../card/reportPeriod";
import { NAMED_PERIODS, periodOfRange, rangeOfPeriod, resolveDateRef } from "./reportPeriods";

const TODAY = "2026-12-31";
const over = (range: NonNullable<NonNullable<ReportDefinition["time"]>["range"]>): ReportDefinition => ({ time: { mode: "RANGE", range } });

describe("a report's period", () => {
  it.each(NAMED_PERIODS)("%s is read back from its own range", (period) => {
    expect(periodOfRange(rangeOfPeriod(period))).toBe(period);
  });

  it("has no name with another offset at either end", () => {
    expect(periodOfRange({ from: { relative: "TODAY", offset: "-P6D" }, to: { relative: "TODAY" } })).toBeNull();
    expect(periodOfRange({ from: { relative: "START_OF_THIS_YEAR" }, to: { relative: "TODAY", offset: "P8W" } })).toBeNull();
  });

  it.each([
    [{ relative: "TODAY", offset: "P8W" }, "2027-02-25"],
    [{ relative: "START_OF_THIS_MONTH", offset: "-P11M" }, "2026-01-01"],
    [{ relative: "SAME_DATE_LAST_QUARTER" }, "2026-09-30"],
    [{ relative: "END_OF_LAST_QUARTER" }, "2026-09-30"],
    [{ relative: "START_OF_LAST_YEAR" }, "2025-01-01"],
    [{ date: "2026-03-31", offset: "-P1M1D" }, "2026-02-27"],
  ] as const)("resolves %j", (ref, day) => {
    expect(resolveDateRef(ref, TODAY)).toBe(day);
  });

  it("the next eight weeks end when they end, and their numbers are of now", () => {
    const ahead = over({ from: { relative: "TODAY" }, to: { relative: "TODAY", offset: "P8W" } });
    expect(periodOf(ahead, undefined, TODAY)).toEqual({ kind: "RANGE", from: TODAY, to: "2027-02-25" });
    expect(asOfDate(ahead, { columns: [], rows: [], shape: "SERIES", to: "2027-02-25" })).toBeNull();
  });

  it("the last thirty days are worded so wherever they were picked", () => {
    expect(periodOf(over(rangeOfPeriod("LAST_30_DAYS")), undefined, TODAY)).toEqual({ kind: "LAST_DAYS", days: 30 });
  });
});
