import { TimeOffDayPart, TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { partialMock } from "@/test/types";
import type { TimeOffRequest } from "@/models/timeOff";
import { monthWeeks } from "@/components/modules/timeOff/lib/leaveDays";
import { layoutWeek } from "./TimeOffMonth";

const request = (id: string, startDate: string, endDate: string) =>
  partialMock<TimeOffRequest>({ id, startDate, endDate, status: TimeOffRequestStatus.Approved, policyId: "p" });

// The week of Mon 9 – Sun 15 Nov 2026.
const week = monthWeeks(2026, 10, 1)[2];

describe("layoutWeek — the profile month's pills", () => {
  it("puts two overlapping requests in two lanes", () => {
    const { segments, more } = layoutWeek(week, [request("a", "2026-11-10", "2026-11-11"), request("b", "2026-11-11", "2026-11-12")], false, false);
    expect(segments.map((s) => [s.request.id, s.lane])).toEqual([["a", 0], ["b", 1]]);
    expect(more).toEqual([]);
  });

  it("turns the second lane into \"+N more\" on a day with more than two, cutting the second lane around it", () => {
    const { segments, more } = layoutWeek(week, [
      request("a", "2026-11-10", "2026-11-11"),
      request("b", "2026-11-11", "2026-11-12"),
      request("c", "2026-11-11", "2026-11-11"),
      request("d", "2026-11-11", "2026-11-11"),
    ], false, false);
    expect(more).toEqual([{ col: 2, count: 3 }]);
    expect(segments.filter((s) => s.lane === 1).map((s) => [s.request.id, s.startCol, s.endCol])).toEqual([["b", 3, 3]]);
  });

  it("squares a run into the next week and fades one past the month's grid", () => {
    const { segments } = layoutWeek(week, [request("long", "2026-11-12", "2027-02-26")], false, true);
    expect(segments[0]).toMatchObject({ startCol: 3, endCol: 6, toRight: true, fadeRight: true });
  });
});

describe("layoutWeek — a holiday takes the first lane of its day", () => {
  const holiday = new Set(["2026-11-11"]);

  it("moves a leave across it to the second lane, and leaves the other days' first lane free", () => {
    const { segments, more } = layoutWeek(week, [request("a", "2026-11-09", "2026-11-13"), request("b", "2026-11-14", "2026-11-14")], false, false, holiday);
    expect(segments.map((s) => [s.request.id, s.lane])).toEqual([["a", 1], ["b", 0]]);
    expect(more).toEqual([]);
  });

  it("counts every leave of the day behind \"+N more\" once two meet on it", () => {
    const { more } = layoutWeek(week, [request("a", "2026-11-11", "2026-11-11"), request("b", "2026-11-11", "2026-11-11")], false, false, holiday);
    expect(more).toEqual([{ col: 2, count: 2 }]);
  });
});

describe("layoutWeek — half days", () => {
  const half = (id: string, startDate: string, endDate: string, startPart: TimeOffDayPart, endPart: TimeOffDayPart) =>
    partialMock<TimeOffRequest>({ id, startDate, endDate, startPart, endPart, status: TimeOffRequestStatus.Approved, policyId: "p" });

  it("puts a morning and an afternoon of one day side by side in one lane", () => {
    const { segments } = layoutWeek(week, [
      half("m", "2026-11-11", "2026-11-11", TimeOffDayPart.FirstHalf, TimeOffDayPart.FirstHalf),
      half("a", "2026-11-11", "2026-11-11", TimeOffDayPart.SecondHalf, TimeOffDayPart.SecondHalf),
    ], false, false);
    expect(segments.map((s) => [s.request.id, s.lane, s.halves])).toEqual([
      ["m", 0, { from: 4, to: 5 }],
      ["a", 0, { from: 5, to: 6 }],
    ]);
  });

  it("keeps a half only at the leave's own edge — whole where it runs on into the next week", () => {
    const { segments } = layoutWeek(week, [
      half("x", "2026-11-12", "2026-11-17", TimeOffDayPart.SecondHalf, TimeOffDayPart.FirstHalf),
    ], false, false);
    expect(segments[0]).toMatchObject({ startCol: 3, endCol: 6, toRight: true, halves: { from: 7, to: 14 } });
  });
});
