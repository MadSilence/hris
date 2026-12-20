import { renderHook } from "@testing-library/react";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { withTestLocale } from "@/test/nextIntl";
import { useLeaveSpanText } from "./leaveSpanText";

jest.mock("@/lib/date", () => {
  const actual = jest.requireActual("@/lib/date");
  return {
    ...actual,
    // The company's order and this year fixed, so "11 Dec" reads the same whenever the test runs.
    useShortDates: () => ({
      date: (iso: string) => actual.formatShortDate(iso, { language: "en", dateStyle: "EUROPEAN", today: new Date(2026, 0, 1) }),
      range: (a: string, b: string) =>
        actual.formatShortRange(a, b, { language: "en", dateStyle: "EUROPEAN", today: new Date(2026, 0, 1) }),
    }),
  };
});

const { FullDay: FULL, FirstHalf: FIRST, SecondHalf: SECOND } = TimeOffDayPart;

const text = () => renderHook(() => useLeaveSpanText()).result.current;

describe("useLeaveSpanText — a range with its halves", () => {
  it("writes a range with no half exactly as before", () => {
    expect(text()({ start: "2026-12-09", end: "2026-12-11", startPart: FULL, endPart: FULL })).toBe("9–11 Dec");
    expect(text()({ start: "2026-12-09", end: "2026-12-09" })).toBe("9 Dec");
  });

  it("names the half of a one-day request", () => {
    expect(text()({ start: "2026-12-11", end: "2026-12-11", startPart: FIRST, endPart: FIRST })).toBe("11 Dec, first half");
    expect(text()({ start: "2026-12-11", end: "2026-12-11", startPart: SECOND, endPart: SECOND })).toBe(
      "11 Dec, second half",
    );
  });

  it("names the half at each end of a range", () => {
    expect(text()({ start: "2026-12-11", end: "2026-12-13", startPart: SECOND, endPart: FULL })).toBe("11 Dec second half – 13 Dec");
    expect(text()({ start: "2026-12-11", end: "2026-12-13", startPart: FULL, endPart: FIRST })).toBe("11 Dec – 13 Dec first half");
    expect(text()({ start: "2026-12-11", end: "2026-12-13", startPart: SECOND, endPart: FIRST })).toBe(
      "11 Dec second half – 13 Dec first half",
    );
  });

  it("takes the words from the page's catalogue", () => {
    const pseudo = withTestLocale("en-XA", () => renderHook(() => useLeaveSpanText()).result.current);
    const half = pseudo({ start: "2026-12-11", end: "2026-12-11", startPart: FIRST, endPart: FIRST });
    expect(half).toMatch(/^\[11 Dec, .+~\]$/);
    expect(half).not.toContain("first half");
  });
});
