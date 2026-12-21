import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { TimeOffRequestUnit } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRequestUnit";
import {
  allowsHalfDays,
  backAfter,
  halfColumns,
  hoursOf,
  isPartDayLeave,
  isValidDayParts,
  keepDayParts,
  partsOffer,
  pillBox,
  sentDayParts,
  WHOLE_DAYS,
} from "./dayParts";

const { FullDay: FULL, FirstHalf: MORNING, SecondHalf: AFTERNOON } = TimeOffDayPart;

describe("allowsHalfDays — the policy switch", () => {
  it("is off for whole days, on for half days and for hours", () => {
    expect(allowsHalfDays(TimeOffRequestUnit.FullDay)).toBe(false);
    expect(allowsHalfDays(TimeOffRequestUnit.HalfDay)).toBe(true);
    expect(allowsHalfDays(TimeOffRequestUnit.Hours)).toBe(true);
    expect(allowsHalfDays(undefined)).toBe(false);
  });
});

describe("the pairs a request may have", () => {
  it("one day: the same part at both ends", () => {
    expect(isValidDayParts(true, { startPart: MORNING, endPart: MORNING })).toBe(true);
    expect(isValidDayParts(true, { startPart: AFTERNOON, endPart: AFTERNOON })).toBe(true);
    expect(isValidDayParts(true, { startPart: AFTERNOON, endPart: FULL })).toBe(false);
  });

  it("a range starts whole or in the afternoon and ends whole or in the morning", () => {
    expect(isValidDayParts(false, { startPart: AFTERNOON, endPart: MORNING })).toBe(true);
    expect(isValidDayParts(false, { startPart: MORNING, endPart: FULL })).toBe(false);
    expect(isValidDayParts(false, { startPart: FULL, endPart: AFTERNOON })).toBe(false);
  });

  it("a one-day morning becoming a range starts again from whole days", () => {
    expect(keepDayParts(true, false, { startPart: MORNING, endPart: MORNING })).toEqual(WHOLE_DAYS);
  });

  it("a range's halves stay while it stays a range, and go when it becomes one day", () => {
    const parts = { startPart: AFTERNOON, endPart: MORNING };
    expect(keepDayParts(false, false, parts)).toBe(parts);
    expect(keepDayParts(false, true, parts)).toEqual(WHOLE_DAYS);
  });

  it("sends whole days where the policy takes no halves", () => {
    expect(sentDayParts("none", true, { startPart: MORNING, endPart: MORNING })).toEqual(WHOLE_DAYS);
    expect(sentDayParts("halves", true, { startPart: MORNING, endPart: MORNING })).toEqual({ startPart: MORNING, endPart: MORNING });
  });
});

describe("leave by the hour", () => {
  const HOURS = TimeOffDayPart.Hours;
  const afternoon = { startPart: HOURS, endPart: HOURS, fromHour: 14, toHour: 16 };

  it("is offered only where both the policy's unit and its smallest piece are hours", () => {
    expect(partsOffer({ unit: "HOURS", minRequestUnit: "HOURS" })).toBe("hours");
    expect(partsOffer({ unit: "DAYS", minRequestUnit: "HOURS" })).toBe("halves");
    expect(partsOffer({ unit: "HOURS", minRequestUnit: "FULL_DAY" })).toBe("none");
    expect(partsOffer(undefined)).toBe("none");
  });

  it("is sent for one day with its hours in order, else as whole days", () => {
    expect(sentDayParts("hours", true, afternoon)).toEqual(afternoon);
    expect(sentDayParts("halves", true, afternoon)).toEqual(WHOLE_DAYS);
    expect(sentDayParts("hours", false, afternoon)).toEqual(WHOLE_DAYS);
    expect(sentDayParts("hours", true, { ...afternoon, toHour: 14 })).toEqual(WHOLE_DAYS);
  });

  it("is drawn on the half it starts in, and the person is back the same day", () => {
    const span = { start: "2026-12-09", end: "2026-12-09", ...afternoon };
    expect(halfColumns(3, 3, span, { startIsEdge: true, endIsEdge: true })).toEqual({ from: 7, to: 8 });
    expect(halfColumns(3, 3, { ...span, fromHour: 9, toHour: 11 }, { startIsEdge: true, endIsEdge: true })).toEqual({ from: 6, to: 7 });
    expect(isPartDayLeave(span)).toBe(true);
    expect(backAfter(span, () => "later")).toBe("2026-12-09");
    expect(hoursOf({ ...span, startPart: MORNING })).toBeUndefined();
  });
});

describe("the half pill's geometry", () => {
  const edges = { startIsEdge: true, endIsEdge: true };

  it("a morning is the left half of its cell, an afternoon the right half", () => {
    expect(halfColumns(3, 3, { startPart: MORNING, endPart: MORNING }, edges)).toEqual({ from: 6, to: 7 });
    expect(halfColumns(3, 3, { startPart: AFTERNOON, endPart: AFTERNOON }, edges)).toEqual({ from: 7, to: 8 });
  });

  it("a leave from an afternoon starts mid-day, one ending on a morning ends mid-day", () => {
    expect(halfColumns(2, 4, { startPart: AFTERNOON, endPart: MORNING }, edges)).toEqual({ from: 5, to: 9 });
    expect(halfColumns(2, 4, {}, edges)).toEqual({ from: 4, to: 10 });
  });

  it("a bar cut short of the leave's own edge stays whole at the cut", () => {
    expect(
      halfColumns(0, 4, { startPart: AFTERNOON, endPart: MORNING }, { startIsEdge: false, endIsEdge: false }),
    ).toEqual({ from: 0, to: 10 });
  });

  it("in pixels: half a 38 px day less the 2 px insets", () => {
    expect(pillBox({ from: 7, to: 8 }, 38, { left: 2, right: 2 })).toEqual({ left: 135, width: 15 });
    expect(pillBox({ from: 4, to: 10 }, 38, { left: 2, right: 2 })).toEqual({ left: 78, width: 110 });
  });
});

describe("backAfter", () => {
  const next = () => "2026-12-14";

  it("is the same day when the leave ends on a morning, else the next working day", () => {
    expect(backAfter({ end: "2026-12-11", endPart: MORNING }, next)).toBe("2026-12-11");
    expect(backAfter({ end: "2026-12-11", endPart: FULL }, next)).toBe("2026-12-14");
    expect(backAfter({ end: "2026-12-11", endPart: AFTERNOON }, next)).toBe("2026-12-14");
  });
});

describe("isPartDayLeave", () => {
  it("is a single morning or afternoon, not a whole day nor a span with a half edge", () => {
    expect(isPartDayLeave({ start: "2026-12-09", end: "2026-12-09", startPart: MORNING, endPart: MORNING })).toBe(true);
    expect(isPartDayLeave({ start: "2026-12-09", end: "2026-12-09", startPart: AFTERNOON, endPart: AFTERNOON })).toBe(true);
    expect(isPartDayLeave({ start: "2026-12-09", end: "2026-12-09", startPart: FULL, endPart: FULL })).toBe(false);
    expect(isPartDayLeave({ start: "2026-12-08", end: "2026-12-09", startPart: AFTERNOON, endPart: MORNING })).toBe(false);
  });
});
