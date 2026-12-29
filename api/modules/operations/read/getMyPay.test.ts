/**
 * @jest-environment node
 */
const payPeriods = jest.fn();
const callerId = jest.fn();
jest.mock("@/api/modules/salary/services", () => ({ hrisApiSalaryService: { payPeriods: (...a: unknown[]) => payPeriods(...a) } }));
jest.mock("@/api/clients/hrisApiClient/callerId", () => ({ callerId: () => callerId() }));

import { runOperation } from "../registry";

const ME = "11111111-1111-4111-8111-111111111111";
const line = (over: Record<string, unknown>) => ({
  kind: "SALARY", amount: 0, label: null, detail: null, from: null, to: null, dates: [], days: null, minutes: null, rate: null,
  extraKind: null, correctsPeriodStart: null, correctsKind: null, segments: null, ...over,
});
const period = (periodStart: string, currency: string, toBePaid: number, lines: unknown[] = []) => ({
  periodStart, periodEnd: periodStart.replace("-01", "-28"), status: "CLOSED", currency, basis: "MONTH", salary: 3000, takenOff: 3000 - toBePaid,
  added: 0, toBePaid, loggedMinutes: null, hourlyRate: null, tracksAttendance: true, lines,
});

beforeEach(() => {
  jest.clearAllMocks();
  callerId.mockResolvedValue(ME);
  payPeriods.mockResolvedValue({
    years: [2026], firstPeriodEnd: null, totals: [],
    items: [
      period("2026-11-01", "EUR", 2700, [line({ amount: 3000 }), line({ kind: "MISSING_DAYS", amount: -300, dates: ["2026-11-03", "2026-11-04"], days: 2, rate: 150 })]),
      period("2026-11-01", "USD", 100),
      period("2026-10-01", "EUR", 3000),
      period("2026-09-01", "EUR", 3000),
    ],
  });
});

describe("get_my_pay", () => {
  it("answers from the session's own person: the last two periods, whole, with the lines they are made of", async () => {
    const out = (await runOperation("panel", "get_my_pay", {})) as { periods: { from: string; currency: string; lines: unknown[] }[]; total: number };
    expect(payPeriods).toHaveBeenCalledWith(ME, null);
    expect(out.periods.map((p) => [p.from, p.currency])).toEqual([["2026-11-01", "EUR"], ["2026-11-01", "USD"], ["2026-10-01", "EUR"]]);
    expect(out.periods[0].lines[1]).toEqual({ kind: "MISSING_DAYS", amount: -300, dates: ["2026-11-03", "2026-11-04"], days: 2, rate: 150 });
    expect(out).toMatchObject({ total: 3, truncated: true });
  });

  it("has no way to name anybody else, and does not exist outside noddo", async () => {
    expect(await runOperation("panel", "get_my_pay", { personId: "22222222-2222-4222-8222-222222222222" })).toMatchObject({ error: { code: "INVALID_ARGUMENTS" } });
    expect(await runOperation("mcp", "get_my_pay", {})).toMatchObject({ error: { code: "UNKNOWN_OPERATION" } });
    callerId.mockResolvedValue(null);
    expect(await runOperation("panel", "get_my_pay", {})).toMatchObject({ error: { code: "CANNOT_ANSWER" } });
    expect(payPeriods).not.toHaveBeenCalled();
  });
});
