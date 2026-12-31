import { renderHook } from "@testing-library/react";
import type { ReportColumn, ReportDefinition, ReportMeasureValue, ReportResult, ReportRow } from "@/api/modules/reports/dto";
import { headcountByDepartment, peopleTable } from "@/test/fixtures/reportResults";
import { findingOf } from "./finding";
import { useFindingWords } from "./useFindingWords";

type Values = Record<string, ReportMeasureValue>;

const measure = (key: string, additive = true): ReportColumn => ({ key, label: key, kind: "MEASURE", additive });
const dimension = (key: string, type?: string): ReportColumn => ({ key, label: key, kind: "DIMENSION", type });

const say = (definition: ReportDefinition, result: ReportResult): string | null => {
  const { result: words } = renderHook(() => useFindingWords());
  return words.current(findingOf(definition, result));
};

/** Groups of one field, as `[name, figure]`; a null name is the people whose field is empty. */
const groups = (key: string, field: string, rows: [string | null, ReportMeasureValue][], total: ReportMeasureValue, extra: Partial<ReportResult> = {}): ReportResult => ({
  shape: "AGGREGATE",
  columns: [dimension(field), measure(key)],
  rows: rows.map(([name, value]) => ({
    dimensions: [name === null ? { label: "Not filled in" } : { value: name, label: name }],
    values: { [key]: value },
  })),
  totals: { values: { [key]: total } },
  ...extra,
});

const MONTHS = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}-01`);

const series = (keys: string[], days: string[], values: (i: number) => Values, extra: Partial<ReportResult> = {}, row: (i: number) => Partial<ReportRow> = () => ({})): ReportResult => ({
  shape: "SERIES",
  from: days[0],
  to: "2026-12-31",
  columns: [dimension("period", "DATE"), ...keys.map((k) => measure(k))],
  rows: days.map((d, i) => ({ dimensions: [{ value: d, label: d }], values: values(i), people: 40, ...row(i) })),
  ...extra,
});

const byMonth: ReportDefinition = { time: { mode: "RANGE", range: { step: "MONTH" } } };
const people: ReportDefinition = { dataset: "PEOPLE" };

describe("the leader's share", () => {
  const departments = (rows: [string | null, number][], extra?: Partial<ReportResult>) =>
    groups("headcount", "sys:department", rows, rows.reduce((n, r) => n + r[1], 0), extra);

  it("names the biggest group and its share of the whole", () => {
    expect(say(people, departments([["Sales", 20], ["Engineering", 41], ["People", 39]]))).toBe(
      "The biggest group is Engineering, 41% of people",
    );
  });

  it.each([
    ["leavers", "sys:termination_reason", "The most common reason is A, 75% of leavers"],
    ["leavers", "sys:hire_date", "The biggest group is A, 75% of leavers"],
    ["leavers", "sys:department", "The most leavers are in A, 75% of all"],
    ["count", "sys:missing_fields", "A is missing most often, on 75% of profiles with a gap"],
    ["overdue_tasks", "lifecycle:doer", "The most overdue tasks are with A, 75% of all"],
  ])("words %s by %s as what it counts", (key, field, line) => {
    expect(say({}, groups(key, field, [["A", 6], ["B", 2]], 8))).toBe(line);
  });

  it("says nothing with a hidden small group, whether or not it would lead", () => {
    expect(findingOf(people, headcountByDepartment())).toBeNull();
    const hiddenTotal = departments([["A", 6], ["B", 2]]);
    hiddenTotal.totals = { values: { headcount: null }, suppressed: ["headcount"] };
    expect(findingOf(people, hiddenTotal)).toBeNull();
  });

  it("says nothing when two groups lead, when there is one group, or when the leader is people with the field empty", () => {
    expect(findingOf(people, departments([["A", 5], ["B", 5]]))).toBeNull();
    expect(findingOf(people, departments([["A", 5]]))).toBeNull();
    expect(findingOf(people, departments([[null, 8], ["B", 5]]))).toBeNull();
  });

  it("says nothing for figures that do not add up, for a zero whole and for a balance below zero", () => {
    const rate = groups("turnover_rate", "sys:department", [["A", 20], ["B", 5]], 9);
    rate.columns[1].additive = false;
    expect(findingOf(people, rate)).toBeNull();
    expect(findingOf({}, groups("hours", "sys:department", [["A", 0], ["B", 0]], 0))).toBeNull();
    expect(findingOf({}, groups("open_balance", "sys:department", [["A", 12], ["B", -4]], 8))).toBeNull();
  });

  it("takes a list cut short only when it was cut from the biggest down", () => {
    const cut = departments([["A", 6], ["B", 2]], { groupsNotShown: 3 });
    expect(findingOf(people, cut)).toBeNull();
    expect(findingOf({ sort: [{ by: "measure:headcount", dir: "DESC" }] }, cut)).toMatchObject({ kind: "LEADER", group: "A" });
  });

  it("speaks of money in one currency and never across two", () => {
    const eur = (amount: number) => ({ currency: "EUR", amount });
    const gbp = (amount: number) => ({ currency: "GBP", amount });
    const one = groups("monthly_salary", "sys:department", [["A", [eur(41)]], ["B", [eur(59)]]], [eur(100)]);
    expect(say({ dataset: "SALARY" }, one)).toBe("The highest payroll is in B, 59% of all");
    const two = groups("monthly_salary", "sys:department", [["A", [eur(41)]], ["B", [eur(9), gbp(50)]]], [eur(50), gbp(50)]);
    expect(findingOf({ dataset: "SALARY" }, two)).toBeNull();
  });

  it("says nothing about a stretch the field's history does not cover", () => {
    const flow = (from: string): ReportResult =>
      groups("hires", "sys:department", [["A", 6], ["B", 2]], 8, {
        shape: "FLOW",
        from: "2026-01-01",
        to: "2026-12-31",
        coverage: [{ field: "sys:department", from }],
      });
    expect(say(people, flow("2025-11-01"))).toBe("The most hires are in A, 75% of all");
    expect(findingOf(people, flow("2026-09-01"))).toBeNull();
  });
});

describe("the change against a year ago", () => {
  const headcount = (now: number, before: number | null, coverage = "2024-01-01") =>
    series(["headcount"], ["2025-12-31", "2026-06-30", "2026-12-31"], (i) => ({ headcount: i === 2 ? now : 90 }), {
      from: "2025-12-31",
      compareTo: "2025-12-31",
      coverage: [{ field: "sys:status", from: coverage }],
    }, () => ({ compare: { headcount: before } }));

  it("says how much headcount moved, either way", () => {
    expect(say(byMonth, headcount(114, 100))).toBe("Headcount is up 14% in a year");
    expect(say(byMonth, headcount(95, 100))).toBe("Headcount is down 5% in a year");
  });

  it("says nothing with no change, no year-ago figure, a zero one, or a history that starts later", () => {
    expect(findingOf(byMonth, headcount(100, 100))).toBeNull();
    expect(findingOf(byMonth, headcount(114, null))).toBeNull();
    expect(findingOf(byMonth, headcount(114, 0))).toBeNull();
    expect(findingOf(byMonth, headcount(114, 100, "2026-03-01"))).toBeNull();
  });

  const hires = (coverage: string) =>
    series(["hires"], MONTHS, (i) => ({ hires: i === 9 ? 14 : 3 }), {
      compareTo: "2025-12-31",
      coverage: [{ field: "sys:hire_date", from: coverage }],
    }, () => ({ compare: { hires: 2 } }));

  it("adds the year's hires up against the year before, and falls back to the peak month without that year", () => {
    expect(say(byMonth, hires("2024-06-01"))).toBe("47 people joined, 23 more than a year earlier");
    expect(say(byMonth, hires("2025-12-01"))).toBe("October had the most hires");
  });

  it("compares a rolling turnover with the one a year before", () => {
    const turnover = (coverage: string) =>
      series(["turnover_rate"], ["2025-12-31", "2026-06-30", "2026-12-31"], (i) => ({ turnover_rate: [6.1, 5, 4.4][i] }), {
        from: "2025-12-31",
        coverage: [{ field: "sys:status", from: coverage }],
      });
    const rolling: ReportDefinition = { time: { mode: "RANGE", range: { step: "MONTH", window: "YEAR" } } };
    expect(say(rolling, turnover("2024-06-01"))).toBe("Turnover is down to 4.4%, from 6.1% a year ago");
    expect(findingOf(rolling, turnover("2025-06-01"))).toBeNull();
    expect(findingOf(byMonth, turnover("2024-06-01"))).toBeNull();
  });

  it("compares the pay gap only while both are a gap the same way round", () => {
    const gap = (now: number, before: number): ReportResult => ({
      shape: "AGGREGATE",
      from: "2026-12-31",
      to: "2026-12-31",
      compareTo: "2025-12-31",
      columns: [measure("pay_gap", false)],
      rows: [{ values: { pay_gap: now }, compare: { pay_gap: before } }],
    });
    expect(say({ dataset: "SALARY" }, gap(4.2, 5))).toBe("The pay gap is down to 4.2%, from 5% a year ago");
    expect(findingOf({ dataset: "SALARY" }, gap(-1, 5))).toBeNull();
  });
});

describe("the peak month", () => {
  const timeOff: ReportDefinition = { ...byMonth, dataset: "TIME_OFF" };
  const absence = (at: number, extra?: Partial<ReportResult>, row?: (i: number) => Partial<ReportRow>) =>
    series(["absence_days"], MONTHS, (i) => ({ absence_days: i === at ? 90 : 20 }), extra, row);

  it("names the one month above the others", () => {
    expect(say(timeOff, absence(7))).toBe("August had the most days away");
  });

  it("adds joiners and leavers up for the busiest month", () => {
    const moves = series(["hires", "leavers"], MONTHS, (i) => ({ hires: i === 2 ? 6 : 1, leavers: i === 9 ? 8 : 1 }));
    expect(say(byMonth, moves)).toBe("October was the busiest month");
  });

  it("says nothing when two months share the top, nothing happened, or a month is hidden", () => {
    expect(findingOf(timeOff, series(["absence_days"], MONTHS, (i) => ({ absence_days: i < 2 ? 9 : 1 })))).toBeNull();
    expect(findingOf(timeOff, series(["absence_days"], MONTHS, () => ({ absence_days: 0 })))).toBeNull();
    expect(findingOf(timeOff, absence(7, {}, (i) => (i === 3 ? { suppressed: ["absence_days"] } : {})))).toBeNull();
  });

  it("says nothing over months before the company was here", () => {
    expect(findingOf(timeOff, absence(7, {}, (i) => (i < 4 ? { people: 0 } : {})))).toBeNull();
    expect(findingOf(timeOff, absence(7, { coverage: [{ field: "sys:status", from: "2026-05-01" }] }))).toBeNull();
  });

  it("does not call a rate over a month still running the peak", () => {
    const rate = (to: string) => series(["absence_rate"], MONTHS, (i) => ({ absence_rate: i === 11 ? 30 : 4 }), { to });
    expect(findingOf(timeOff, rate("2026-12-02"))).toBeNull();
    expect(say(timeOff, rate("2026-12-31"))).toBe("Absence peaks in December");
  });

  it("names the week for leave ahead, and says nothing of weeks or stocks otherwise", () => {
    const weekly: ReportDefinition = { dataset: "TIME_OFF", time: { mode: "RANGE", range: { step: "WEEK" } } };
    const weeks = ["2026-12-10", "2026-12-14", "2026-12-21", "2026-12-28"];
    const away = series(["people_away"], weeks, (i) => ({ people_away: [3, 5, 44, 20][i] }));
    expect(findingOf(weekly, away)).toEqual({ kind: "PEAK_WEEK", week: "2026-12-21", count: 44 });
    expect(say(weekly, away)).toMatch(/^44 people are away in the week of 21 Dec/);
    expect(findingOf(weekly, series(["hours"], weeks, (i) => ({ hours: i })))).toBeNull();
    expect(findingOf({ ...byMonth, dataset: "SALARY" }, series(["monthly_salary"], MONTHS, (i) => ({ monthly_salary: [{ currency: "EUR", amount: i }] })))).toBeNull();
  });
});

it("says nothing of a list, or of no result yet", () => {
  expect(findingOf(people, peopleTable())).toBeNull();
  expect(findingOf(people, undefined)).toBeNull();
});
