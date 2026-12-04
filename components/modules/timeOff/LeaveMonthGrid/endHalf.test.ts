import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { endHalf } from "./LeaveMonthGrid";

/** The request window's grid: an end circle that is half a day fills only that half (TIME_OFF.md § "Half days" 9). */
describe("endHalf", () => {
  it("fills the left half for a morning and the right half for an afternoon on one day", () => {
    const day = (part: TimeOffDayPart) => ({ start: "2026-12-11", end: "2026-12-11", startPart: part, endPart: part });
    expect(endHalf("2026-12-11", day(TimeOffDayPart.FirstHalf))).toBe("left");
    expect(endHalf("2026-12-11", day(TimeOffDayPart.SecondHalf))).toBe("right");
    expect(endHalf("2026-12-11", day(TimeOffDayPart.FullDay))).toBeNull();
  });

  it("marks a range's afternoon start and morning end, and nothing between", () => {
    const range = { start: "2026-12-09", end: "2026-12-11", startPart: TimeOffDayPart.SecondHalf, endPart: TimeOffDayPart.FirstHalf };
    expect(endHalf("2026-12-09", range)).toBe("right");
    expect(endHalf("2026-12-10", range)).toBeNull();
    expect(endHalf("2026-12-11", range)).toBe("left");
    expect(endHalf("2026-12-09", { start: "2026-12-09", end: "2026-12-11" })).toBeNull();
  });
});
