import type { AttendanceLogDay } from "@/models/attendance";
import { translatorFor } from "@/test/nextIntl";
import { partialMock } from "@/test/types";
import { beyondNormNotice, daysTheLogWrites } from "./PersonAttendanceTab";

const t = translatorFor("attendance") as unknown as Parameters<typeof beyondNormNotice>[2];

const day = (date: string, loggedMinutes: number): AttendanceLogDay =>
  partialMock<AttendanceLogDay>({ date, normMinutes: 480, loggedMinutes, employed: true, onLeave: false, holiday: null });

describe("the overtime notice of Log hours", () => {
  const picked = [day("2026-12-04", 0), day("2026-12-07", 510), day("2026-12-08", 510), day("2026-12-09", 510)];

  it("says nothing when the days that already have hours are kept", () => {
    expect(beyondNormNotice(daysTheLogWrites(picked, false), 480, t)).toBeNull();
  });

  it("counts a replaced day from nothing, so a full day does not pass its norm", () => {
    expect(beyondNormNotice(daysTheLogWrites(picked, true), 480, t)).toBeNull();
    expect(beyondNormNotice(daysTheLogWrites(picked, true), 540, t)).toContain("4 of the picked days");
  });
});
