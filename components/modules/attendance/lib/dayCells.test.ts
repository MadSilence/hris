import type { AttendanceLogDay } from "@/models/attendance";
import { dayLook, weeksOf, withoutEntries, workingDaysIn } from "./dayCells";

const day = (date: string, over: Partial<AttendanceLogDay> = {}): AttendanceLogDay => ({
  date,
  employed: true,
  workingDay: true,
  normMinutes: 480,
  expected: true,
  holiday: null,
  onLeave: false,
  missing: false,
  loggedMinutes: 0,
  overtimeMinutes: 0,
  entries: [],
  tracked: true,
  leaveName: null,
  ...over,
});

const weekend = (date: string) => day(date, { workingDay: false, normMinutes: 0, expected: false });

describe("dayLook", () => {
  it("draws hours first, then what is owed, then the calendar", () => {
    expect(dayLook(day("2026-12-01", { loggedMinutes: 480 }), "2026-12-10")).toBe("logged");
    expect(dayLook(day("2026-12-01", { loggedMinutes: 570, overtimeMinutes: 90 }), "2026-12-10")).toBe("over");
    expect(dayLook(day("2026-12-02", { missing: true }), "2026-12-10")).toBe("missing");
    expect(dayLook(day("2026-12-10"), "2026-12-10")).toBe("today");
    expect(dayLook(day("2026-12-11"), "2026-12-10")).toBe("future");
    expect(dayLook(weekend("2026-12-05"), "2026-12-10")).toBe("off");
    expect(dayLook(day("2026-12-03", { employed: false }), "2026-12-10")).toBe("outside");
  });

  it("a past working day of an untracked person owes nothing", () => {
    expect(dayLook(day("2026-12-03", { tracked: false }), "2026-12-10")).toBe("quiet");
  });

  it("a weekend with hours is drawn as logged", () => {
    expect(dayLook({ ...weekend("2026-12-05"), loggedMinutes: 240 }, "2026-12-10")).toBe("logged");
  });
});

describe("weeksOf", () => {
  it("splits on Monday and sums each week under its own days", () => {
    const weeks = weeksOf([
      day("2026-12-03", { loggedMinutes: 480 }), // Thu
      day("2026-12-04", { loggedMinutes: 240 }), // Fri
      weekend("2026-12-05"),
      weekend("2026-12-06"),
      day("2026-12-07", { loggedMinutes: 480 }), // Mon
    ], "2026-12-10");

    expect(weeks).toHaveLength(2);
    expect(weeks[0].loggedMinutes).toBe(720);
    expect(weeks[1].loggedMinutes).toBe(480);
  });

  it("joins a leave's consecutive days into one band with its name, and stops at the weekend", () => {
    const weeks = weeksOf([
      day("2026-11-23", { onLeave: true, leaveName: "Annual leave", normMinutes: 0 }),
      day("2026-11-24", { onLeave: true, leaveName: "Annual leave", normMinutes: 0 }),
      day("2026-11-25", { onLeave: true, leaveName: "Annual leave", normMinutes: 0 }),
      day("2026-11-26", { loggedMinutes: 480 }),
    ], "2026-12-10");

    const [band, after] = weeks[0].cells;
    expect(band).toMatchObject({ kind: "band", name: "Annual leave", holiday: false });
    expect(band.kind === "band" && band.days).toHaveLength(3);
    expect(after).toMatchObject({ kind: "day", look: "logged" });
  });

  it("a private leave stays a band without a name", () => {
    const weeks = weeksOf([day("2026-11-23", { onLeave: true, leaveName: null, normMinutes: 0 })], "2026-12-10");
    expect(weeks[0].cells[0]).toMatchObject({ kind: "band", name: null });
  });
});

describe("workingDaysIn", () => {
  it("skips the weekend, leave and holidays, whichever way the drag ran", () => {
    const days = [
      day("2026-12-03"),
      day("2026-12-04", { holiday: "Founders' day", workingDay: false, normMinutes: 0 }),
      weekend("2026-12-05"),
      weekend("2026-12-06"),
      day("2026-12-07", { onLeave: true }),
      day("2026-12-08"),
    ];
    expect(workingDaysIn(days, "2026-12-08", "2026-12-03")).toEqual(["2026-12-03", "2026-12-08"]);
  });
});

describe("withoutEntries", () => {
  const entry = (id: string, minutes: number) => ({
    id, userId: "u", workDate: "2026-12-28", startTime: "09:00", endTime: "12:00", minutes, description: null,
  });

  it("takes a held entry out of its day and its hours", () => {
    const days = [day("2026-12-28", { loggedMinutes: 510, overtimeMinutes: 30, entries: [entry("a", 180), entry("b", 330)] })];
    const [shown] = withoutEntries(days, new Set(["b"]));
    expect(shown.entries.map((e) => e.id)).toEqual(["a"]);
    expect(shown.loggedMinutes).toBe(180);
    expect(shown.overtimeMinutes).toBe(0);
  });

  it("leaves the days untouched when nothing is held", () => {
    const days = [day("2026-12-28", { loggedMinutes: 180, entries: [entry("a", 180)] })];
    expect(withoutEntries(days, new Set())).toBe(days);
  });
});
