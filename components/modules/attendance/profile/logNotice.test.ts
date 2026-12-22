import type { AttendanceLogDay } from "@/models/attendance";
import { translatorFor } from "@/test/nextIntl";
import { partialMock } from "@/test/types";
import { beyondNormNotice, daysTheLogWrites, dragFromPress, pickedRange } from "./PersonAttendanceTab";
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

  it("counts the days off among several picked, in the singular for one", () => {
    const week = [day("2026-12-04", 0), day("2026-12-05", 0, 0), day("2026-12-06", 0, 0)];
    expect(beyondNormNotice(week, 240, t)?.lines).toEqual([
      "2 of these days are days off. Hours on them count as overtime.",
    ]);
    expect(beyondNormNotice(week.slice(0, 2), 240, t)?.lines).toEqual([
      "1 of these days is a day off. Hours on it count as overtime.",
    ]);
  });

  it("says a day of leave is time off, not a day that is never worked", () => {
    const leave = partialMock<AttendanceLogDay>({ ...day("2026-12-03", 0, 0), onLeave: true });
    expect(beyondNormNotice([leave], 120, t, "en")).toEqual({
      title: "Thursday is a day of time off",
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

describe("a press on a logged day", () => {
  it("waits on the day itself, so a release there opens it", () => {
    expect(dragFromPress("2026-12-03", "2026-12-03", true)).toBeNull();
  });

  it("starts the pick from it once the pointer reaches another day", () => {
    expect(dragFromPress("2026-12-03", "2026-12-04", true)).toBe("2026-12-03");
  });

  it("picks nothing for a reader who may not log, nor without a press", () => {
    expect(dragFromPress("2026-12-03", "2026-12-04", false)).toBeNull();
    expect(dragFromPress(null, "2026-12-04", true)).toBeNull();
  });
});

describe("the days a range picks", () => {
  const working = (date: string) => partialMock<AttendanceLogDay>({ ...day(date, 480), workingDay: true });
  const week = ["2026-12-07", "2026-12-08", "2026-12-09"].map(working);

  it("holds the day it ends on once, in either direction", () => {
    expect(pickedRange(week, "2026-12-07", "2026-12-09")).toEqual(["2026-12-07", "2026-12-08", "2026-12-09"]);
    expect(pickedRange(week, "2026-12-09", "2026-12-07")).toEqual(["2026-12-07", "2026-12-08", "2026-12-09"]);
  });

  it("takes a day off it ends on", () => {
    expect(pickedRange([...week, day("2026-12-12", 0, 0)], "2026-12-09", "2026-12-12")).toEqual(["2026-12-09", "2026-12-12"]);
  });
});
