import { nonWorkingDayTest } from "@/lib/date";
import type { AttendanceLogDay } from "@/models/attendance";
import { dayLook, holidayRun, joinedSpan, offersPlus, weeksOf, withoutEntries, workingDaysIn, workweekSpan } from "./dayCells";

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

const monFri = nonWorkingDayTest();
const sunThu = nonWorkingDayTest(["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY"]);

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
    expect(band).toMatchObject({ kind: "band", name: "Annual leave" });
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
    id, userId: "u", workDate: "2026-12-28", startTime: "09:00", endTime: "12:00", minutes, description: null, version: 0,
  });

  it("takes a held entry out of its day and its hours", () => {
    const days = [day("2026-12-28", { loggedMinutes: 510, overtimeMinutes: 30, entries: [entry("a", 180), entry("b", 330)] })];
    const { days: [shown] } = withoutEntries({ days }, new Set(["b"]));
    expect(shown.entries.map((e) => e.id)).toEqual(["a"]);
    expect(shown.loggedMinutes).toBe(180);
    expect(shown.overtimeMinutes).toBe(0);
  });

  it("leaves the days untouched when nothing is held", () => {
    const days = [day("2026-12-28", { loggedMinutes: 180, entries: [entry("a", 180)] })];
    expect(withoutEntries({ days }, new Set()).days).toBe(days);
  });

  it("lowers the period's hours and overtime by what is held, and nothing else of its totals", () => {
    const days = [
      day("2026-12-28", { loggedMinutes: 510, overtimeMinutes: 30, entries: [entry("a", 180), entry("b", 330)] }),
      day("2026-12-29", { loggedMinutes: 540, overtimeMinutes: 60, entries: [entry("c", 540)] }),
    ];
    const totals = { expectedDays: 4, loggedDays: 2, loggedMinutes: 1050, expectedMinutes: 1920, missingDays: 2, overtimeMinutes: 90 };
    expect(withoutEntries({ days, totals }, new Set(["b"])).totals).toEqual({ ...totals, loggedMinutes: 720, overtimeMinutes: 60 });
    expect(withoutEntries({ days, totals }, new Set(["c"])).totals).toEqual({
      ...totals, loggedDays: 1, loggedMinutes: 510, overtimeMinutes: 30,
    });
  });

  it("invents no overtime on a day the server counts none on", () => {
    const days = [day("2026-12-28", { normMinutes: 0, loggedMinutes: 510, entries: [entry("a", 180), entry("b", 330)] })];
    const totals = { expectedDays: 0, loggedDays: 1, loggedMinutes: 510, expectedMinutes: 0, missingDays: 0, overtimeMinutes: 0 };
    const shown = withoutEntries({ days, totals }, new Set(["b"]));
    expect(shown.days[0].overtimeMinutes).toBe(0);
    expect(shown.totals).toMatchObject({ loggedMinutes: 180, overtimeMinutes: 0 });
  });
});

describe("holidays", () => {
  const holiday = (date: string, name: string) => day(date, { holiday: name, workingDay: false, normMinutes: 0, expected: false });

  it("a holiday is a day off, not a band", () => {
    const weeks = weeksOf([holiday("2026-11-30", "St Andrew’s Day")], "2026-12-10");
    expect(weeks[0].cells[0]).toMatchObject({ kind: "day", look: "off" });
  });

  it("names a run of holidays once each, from its first day to its last", () => {
    const days = [day("2026-11-27"), holiday("2026-11-30", "St Andrew’s Day"), holiday("2026-12-01", "National Day")];
    expect(holidayRun(days, "2026-12-01")).toEqual({
      from: "2026-11-30", to: "2026-12-01", names: ["St Andrew’s Day", "National Day"],
    });
    expect(holidayRun(days, "2026-11-27")).toBeNull();
  });
});

describe("workweekSpan", () => {
  it("covers Monday to Friday of the week, not its weekend", () => {
    const [first, second] = weeksOf([
      weekend("2026-11-15"),
      day("2026-11-16"), day("2026-11-17"), day("2026-11-18"), day("2026-11-19"), day("2026-11-20"),
      weekend("2026-11-21"), weekend("2026-11-22"),
    ], "2026-12-10");
    expect(workweekSpan(first, monFri)).toBeNull();
    expect(workweekSpan(second, monFri)).toEqual({ start: 0, span: 5 });
  });

  it("is the company's own week: one that works Sunday to Thursday has a total under a lone Sunday, none under Friday and Saturday", () => {
    const [sunday, week] = weeksOf([day("2026-11-15"), day("2026-11-16"), day("2026-11-17")], "2026-12-10");
    expect(workweekSpan(sunday, sunThu)).toEqual({ start: 0, span: 1 });
    expect(workweekSpan(week, sunThu)).toEqual({ start: 0, span: 2 });
    const [daysOff] = weeksOf([weekend("2026-11-20"), weekend("2026-11-21")], "2026-12-10");
    expect(workweekSpan(daysOff, sunThu)).toBeNull();
  });
});

describe("offersPlus", () => {
  it("offers the + on a past day with no hours, owed or not, and nowhere else", () => {
    expect(offersPlus("missing")).toBe(true);
    expect(offersPlus("quiet")).toBe(true);
    expect(offersPlus("future")).toBe(false);
    expect(offersPlus("logged")).toBe(false);
    expect(offersPlus("off")).toBe(false);
  });
});

describe("joinedSpan", () => {
  const before = (date: string) => day(date, { employed: false });

  it("sits over the longest weekday run before the first day", () => {
    // Sun 15 Nov, Mon 16 – Fri 20, Sat 21, Sun 22, joined Mon 23.
    const days = [
      before("2026-11-15"),
      ...["16", "17", "18", "19", "20"].map((d) => before(`2026-11-${d}`)),
      before("2026-11-21"),
      before("2026-11-22"),
      day("2026-11-23"),
    ];
    expect(joinedSpan(days, monFri)).toEqual({ joined: "2026-11-23", lead: 8, start: 1, span: 5 });
  });

  it("breaks the run at the company's days off", () => {
    // Sun 15 – Thu 19 worked, Fri 20 and Sat 21 off, joined Sun 22.
    const days = [...["15", "16", "17", "18", "19", "20", "21"].map((d) => before(`2026-11-${d}`)), day("2026-11-22")];
    expect(joinedSpan(days, sunThu)).toEqual({ joined: "2026-11-22", lead: 7, start: 0, span: 5 });
  });

  it("spreads over everything before the first day when no run is wide enough", () => {
    // Sat 14, Sun 15, Mon 16, joined Tue 17.
    const days = [before("2026-11-14"), before("2026-11-15"), before("2026-11-16"), day("2026-11-17")];
    expect(joinedSpan(days, monFri)).toEqual({ joined: "2026-11-17", lead: 3, start: 0, span: 3 });
  });

  it("is nothing for someone employed from the period's first day, or never in it", () => {
    expect(joinedSpan([day("2026-11-16"), day("2026-11-17")], monFri)).toBeNull();
    expect(joinedSpan([before("2026-11-16")], monFri)).toBeNull();
  });
});
