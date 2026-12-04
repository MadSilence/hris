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

const { FullDay: FULL, FirstHalf: MORNING, SecondHalf: AFTERNOON } = TimeOffDayPart;

const text = () => renderHook(() => useLeaveSpanText()).result.current;

describe("useLeaveSpanText — a range with its halves (TIME_OFF.md § Half days 7)", () => {
  it("writes a range with no half exactly as before", () => {
    expect(text()({ start: "2026-12-09", end: "2026-12-11", startPart: FULL, endPart: FULL })).toBe("9–11 Dec");
    expect(text()({ start: "2026-12-09", end: "2026-12-09" })).toBe("9 Dec");
  });

  it("names the half of a one-day request", () => {
    expect(text()({ start: "2026-12-11", end: "2026-12-11", startPart: MORNING, endPart: MORNING })).toBe("11 Dec, morning");
    expect(text()({ start: "2026-12-11", end: "2026-12-11", startPart: AFTERNOON, endPart: AFTERNOON })).toBe(
      "11 Dec, afternoon",
    );
  });

  it("names the half at each end of a range", () => {
    expect(text()({ start: "2026-12-11", end: "2026-12-13", startPart: AFTERNOON, endPart: FULL })).toBe("11 Dec afternoon – 13 Dec");
    expect(text()({ start: "2026-12-11", end: "2026-12-13", startPart: FULL, endPart: MORNING })).toBe("11 Dec – 13 Dec morning");
    expect(text()({ start: "2026-12-11", end: "2026-12-13", startPart: AFTERNOON, endPart: MORNING })).toBe(
      "11 Dec afternoon – 13 Dec morning",
    );
  });

  it("speaks Russian from the ru catalogue", () => {
    const ru = withTestLocale("ru", () => renderHook(() => useLeaveSpanText()).result.current);
    expect(ru({ start: "2026-12-11", end: "2026-12-11", startPart: MORNING, endPart: MORNING })).toBe("11 Dec, утро");
  });
});
