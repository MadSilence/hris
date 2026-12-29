/**
 * @jest-environment node
 */
const log = jest.fn();
const report = jest.fn();
const payPeriod = jest.fn();
const policies = jest.fn();
jest.mock("@/api/modules/attendance/services", () => ({
  hrisApiAttendanceService: {
    log: (...a: unknown[]) => log(...a),
    report: (...a: unknown[]) => report(...a),
    payPeriod: (...a: unknown[]) => payPeriod(...a),
  },
}));
jest.mock("@/api/modules/timeOff/timeOffPolicies/services", () => ({
  hrisTimeOffPoliciesService: { list: () => policies() },
}));

import { withHealthData, WITHHELD } from "../healthScope";
import { runOperation } from "../registry";

const ANN = "11111111-1111-4111-8111-111111111111";
const person = { id: ANN, firstName: "Ann", lastName: "Lee" };
const day = (date: string, over: Record<string, unknown> = {}) => ({
  date, employed: true, workingDay: true, normMinutes: 480, expected: true, holiday: null, onLeave: false, missing: false,
  loggedMinutes: 0, overtimeMinutes: 0, entries: [], leaveName: null, ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  payPeriod.mockResolvedValue({ from: "2026-12-01", to: "2026-12-31", today: "2026-12-10" });
  policies.mockResolvedValue([
    { id: "p1", name: "Vacation", leaveTypeCategory: "VACATION" },
    { id: "p2", name: "Not well", leaveTypeCategory: "SICK" },
  ]);
  log.mockResolvedValue({
    userId: ANN, person, from: "2026-12-01", to: "2026-12-31", expectedUntil: "2026-12-10", today: "2026-12-10",
    totals: { expectedDays: 5, loggedDays: 1, expectedMinutes: 2400, loggedMinutes: 500, overtimeMinutes: 20, missingDays: 1, tracked: true },
    days: [
      day("2026-12-01", { loggedMinutes: 500, overtimeMinutes: 20 }),
      day("2026-12-02", { missing: true }),
      day("2026-12-03", { expected: false, onLeave: true, leaveName: "Not well" }),
      day("2026-12-04", { expected: false, onLeave: true, leaveName: "Vacation" }),
      day("2026-12-05", { workingDay: false, expected: false, normMinutes: 0 }),
      day("2026-12-08", { workingDay: false, expected: false, holiday: "Immaculate Conception" }),
      day("2026-12-09", { expected: false, onLeave: true }),
    ],
  });
});

type Attendance = { logged: number; owed: number; missingDays: number; days: { items: Record<string, unknown>[] } };
const attendance = (args = {}, health = false, door: "panel" | "mcp" = "panel") =>
  withHealthData(health, () => runOperation(door, "get_attendance", { personId: ANN, ...args })) as Promise<Attendance>;

describe("get_attendance", () => {
  it("asks for the company's current period, owed up to today, and says each day in hours", async () => {
    const out = await attendance();
    expect(log).toHaveBeenCalledWith(ANN, { from: "2026-12-01", to: "2026-12-31", expectedUntil: "2026-12-10" });
    expect(out).toMatchObject({ logged: 8.33, owed: 40, overtime: 0.33, missingDays: 1, owedUntil: "2026-12-10" });
    expect(out.days.items).toEqual([
      { date: "2026-12-01", logged: 8.33, owed: 8, overtime: 0.33 },
      { date: "2026-12-02", logged: 0, owed: 8, missing: true },
      { date: "2026-12-03", logged: 0, owed: 0, onLeave: WITHHELD },
      { date: "2026-12-04", logged: 0, owed: 0, onLeave: "Vacation" },
      { date: "2026-12-08", logged: 0, owed: 0, holiday: "Immaculate Conception" },
      { date: "2026-12-09", logged: 0, owed: 0, onLeave: "notVisibleToYou" },
    ]);
  });

  it("names a sick leave only where the company allows it, and no leave at all when it cannot tell which is which", async () => {
    expect((await attendance({}, true)).days.items[2].onLeave).toBe("Not well");
    expect(JSON.stringify(await runOperation("mcp", "get_attendance", { personId: ANN }))).not.toContain("Not well");
    policies.mockRejectedValue(new Error("refused"));
    const out = await attendance();
    expect(out.days.items[2].onLeave).toBe(WITHHELD);
    expect(out.days.items[3].onLeave).toBe(WITHHELD);
  });

  it("takes a period of its own, whole and not too long", async () => {
    await attendance({ from: "2026-10-01", to: "2026-10-31" });
    expect(log).toHaveBeenCalledWith(ANN, { from: "2026-10-01", to: "2026-10-31" });
    for (const args of [{ from: "2026-10-01" }, { from: "2026-10-02", to: "2026-10-01" }, { from: "2026-01-01", to: "2026-12-31" }]) {
      expect(await attendance(args)).toMatchObject({ error: { code: "INVALID_ARGUMENTS" } });
    }
    expect(log).toHaveBeenCalledTimes(1);
  });
});

describe("list_missing_hours", () => {
  it("lists who misses which days, with how many there are in all and the page that shows them", async () => {
    report.mockResolvedValue({
      items: [{ person, totals: { missingDays: 2 }, days: [day("2026-12-02", { missing: true }), day("2026-12-03"), day("2026-12-04", { missing: true, leaveName: "Not well" })] }],
      nextCursor: null, total: 90, missingTotal: 31,
    });
    const out = await runOperation("panel", "list_missing_hours", {});
    expect(report).toHaveBeenCalledWith({ from: "2026-12-01", to: "2026-12-31", expectedUntil: "2026-12-10", filters: null, missingOnly: true, limit: 25 });
    expect(out).toEqual({
      from: "2026-12-01", to: "2026-12-31",
      items: [{ personId: ANN, personName: "Ann Lee", missingDays: 2, dates: ["2026-12-02", "2026-12-04"] }],
      total: 31, truncated: true, link: "/attendance?tab=missing&date=2026-12-01",
    });
  });

  it("refuses a filter it cannot read before asking anything", async () => {
    expect(await runOperation("panel", "list_missing_hours", { filters: ["sys:team"] })).toMatchObject({ error: { code: "INVALID_ARGUMENTS" } });
    expect(report).not.toHaveBeenCalled();
  });
});
