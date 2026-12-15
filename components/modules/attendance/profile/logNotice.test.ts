import type { AttendanceLogDay } from "@/models/attendance";
import { translatorFor } from "@/test/nextIntl";
import { partialMock } from "@/test/types";
import { beyondNormNotice, daysTheLogWrites } from "./PersonAttendanceTab";
import { othersWhoLogged } from "./LoggedDays";

const t = translatorFor("attendance") as unknown as Parameters<typeof beyondNormNotice>[2];

const day = (date: string, loggedMinutes: number, normMinutes = 480): AttendanceLogDay =>
  partialMock<AttendanceLogDay>({ date, normMinutes, loggedMinutes, employed: true, onLeave: false, holiday: null });

describe("the overtime notice of Log hours", () => {
  const picked = [day("2026-12-04", 0), day("2026-12-07", 510), day("2026-12-08", 510), day("2026-12-09", 510)];

  it("says nothing when the days that already have hours are kept", () => {
    expect(beyondNormNotice(daysTheLogWrites(picked, false), 480, t)).toBeNull();
  });

  it("counts a replaced day from nothing, so a full day does not pass its norm", () => {
    expect(beyondNormNotice(daysTheLogWrites(picked, true), 480, t)).toBeNull();
    expect(beyondNormNotice(daysTheLogWrites(picked, true), 540, t)?.lines.join(" ")).toContain("4 of the picked days");
  });

  it("names what one day runs over its norm", () => {
    expect(beyondNormNotice([day("2026-12-03", 0)], 570, t, "en")).toEqual({
      title: "1:30 is over the day’s 8:00",
      lines: ["It counts as overtime."],
    });
  });

  it("names a day with no norm by its weekday and counts all of it", () => {
    expect(beyondNormNotice([day("2026-12-05", 0, 0)], 240, t, "en")).toEqual({
      title: "Saturday isn’t a working day",
      lines: ["All 4:00 count as overtime."],
    });
  });

  it("says a day of leave is time off, not a day that is never worked", () => {
    const leave = partialMock<AttendanceLogDay>({ ...day("2026-12-03", 0, 0), onLeave: true });
    expect(beyondNormNotice([leave], 120, t, "en")).toEqual({
      title: "You’re on time off on Thursday",
      lines: ["All 2:00 count as overtime."],
    });
  });
});

describe("who else logged a day", () => {
  const entry = (loggedBy: { id: string; fullName: string | null } | null) =>
    ({ id: Math.random().toString(), userId: "oliver", loggedBy }) as AttendanceLogDay["entries"][number];

  it("names everybody other than the person once, and never the person", () => {
    const logged = partialMock<AttendanceLogDay>({
      entries: [
        entry({ id: "oliver", fullName: "Oliver Hill" }),
        entry({ id: "mary", fullName: "Mary Johnson" }),
        entry({ id: "peter", fullName: "Peter Brown" }),
        entry({ id: "mary", fullName: "Mary Johnson" }),
        entry(null),
      ],
    });
    expect(othersWhoLogged(logged, "a former colleague")).toEqual(["Mary Johnson", "Peter Brown"]);
  });

  it("says nothing when the person logged it all", () => {
    expect(othersWhoLogged(partialMock<AttendanceLogDay>({ entries: [entry({ id: "oliver", fullName: "Oliver Hill" })] }), "x"))
      .toEqual([]);
  });
});
