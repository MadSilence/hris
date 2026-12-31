import {
  emptyResult,
  headcountByDepartment,
  headcountByMonth,
  headcountByMonthAndDepartment,
  headcountToday,
  hiresAndLeavers,
  peopleTable,
} from "@/test/fixtures/reportResults";
import { buildChart } from "./buildChart";
import { foldRows, hasNoData, pivot } from "./chartData";
import { chooseChart } from "./chooseChart";

describe("chooseChart", () => {
  it("draws a figure with no grouping as one number", () => {
    expect(chooseChart({}, headcountToday())).toBe("NUMBER");
  });

  it("draws names as bars, a series as a line, hires against leavers as two-sided bars", () => {
    expect(chooseChart({}, headcountByDepartment())).toBe("BARS");
    expect(chooseChart({}, headcountByMonth())).toBe("LINE");
    expect(chooseChart({ groupBy: [{ field: "hire_date", bucket: "MONTH" }] }, hiresAndLeavers())).toBe("TWO_SIDED_BARS");
  });

  it("draws a list of people as a table, whatever the hint says", () => {
    expect(chooseChart({ chart: { type: "LINE" } }, peopleTable())).toBe("TABLE");
  });

  it("keeps several lines to the size's limit and turns more groups into a heat map", () => {
    expect(chooseChart({}, headcountByMonthAndDepartment(3))).toBe("MULTI_LINE");
    expect(chooseChart({}, headcountByMonthAndDepartment(9))).toBe("HEAT_MAP");
    expect(chooseChart({ chart: { type: "MULTI_LINE" } }, headcountByMonthAndDepartment(9))).toBe("HEAT_MAP");
  });

  it("draws a donut when picked, from two parts up, its biggest parts kept and the rest folded into a last Other", () => {
    expect(chooseChart({ chart: { type: "PIE" } }, headcountByDepartment(3))).toBe("DONUT");
    expect(chooseChart({ chart: { type: "PIE" } }, headcountByDepartment(14))).toBe("DONUT");
    expect(chooseChart({ chart: { type: "DONUT" } }, headcountByDepartment(1))).toBe("BARS");
    const window = buildChart({ chart: { type: "DONUT" } }, headcountByDepartment(14), "window");
    if (window.kind !== "DONUT") throw new Error(window.kind);
    expect(window.data.categories).toHaveLength(10);
    expect(window.data.categories[9].folded).toBe(5);
    const card = buildChart({ chart: { type: "DONUT" } }, headcountByDepartment(14), "card");
    if (card.kind !== "DONUT") throw new Error(card.kind);
    expect(card.data.categories).toHaveLength(6);
  });

  it("ignores a hint the data cannot carry", () => {
    expect(chooseChart({ chart: { type: "LINE" } }, headcountByDepartment())).toBe("BARS");
    expect(chooseChart({ chart: { type: "something new" } }, headcountByMonth())).toBe("LINE");
  });

  it("reads an older BAR hint as columns over time and bars over names", () => {
    expect(chooseChart({ chart: { type: "BAR" } }, headcountByMonth())).toBe("COLUMNS");
    expect(chooseChart({ chart: { type: "BAR" } }, headcountByDepartment())).toBe("BARS");
  });
});

describe("chart data", () => {
  it("folds the smallest names into Other when the measure adds up", () => {
    const data = foldRows(pivot(headcountByDepartment(9), { axis: 0 }), 6, true);
    expect(data.categories).toHaveLength(6);
    expect(data.categories[5]).toMatchObject({ key: "__other", folded: 4 });
  });

  it("folds and totals a measure the server says adds up, whatever its name, and no other", () => {
    const holidays = (additive: boolean) => {
      const result = headcountByDepartment(14);
      result.columns = result.columns.map((c) => (c.kind === "MEASURE" ? { ...c, additive } : c));
      const chart = buildChart({}, result, "window");
      if (chart.kind !== "BARS") throw new Error(chart.kind);
      return chart.data;
    };
    expect(holidays(true).categories.at(-1)?.key).toBe("__other");
    expect(holidays(true).total?.value).toBe(120);
    expect(holidays(false).categories.at(-1)?.key).not.toBe("__other");
    expect(holidays(false).total).toBeUndefined();
  });

  it("folds into Other only when it would hide two or more groups, in bars and in donuts", () => {
    const bars = (n: number) => buildChart({}, headcountByDepartment(n), "window");
    const nine = bars(9);
    expect(nine.kind === "BARS" && nine.data.categories.map((c) => c.key)).not.toContain("__other");
    const ten = bars(10);
    if (ten.kind !== "BARS") throw new Error(ten.kind);
    expect(ten.data.categories.at(-1)).toMatchObject({ key: "__other", folded: 2 });
    const donut = (n: number) => buildChart({ chart: { type: "DONUT" } }, headcountByDepartment(n), "window");
    const ten2 = donut(10);
    expect(ten2.kind === "DONUT" && ten2.data.categories.map((c) => c.key)).not.toContain("__other");
    const eleven = donut(11);
    if (eleven.kind !== "DONUT") throw new Error(eleven.kind);
    expect(eleven.data.categories.at(-1)).toMatchObject({ key: "__other", folded: 2 });
  });

  it("carries a group's second line from the result into the chart", () => {
    const result = headcountByDepartment(2);
    result.rows[0].dimensions = [{ ...result.rows[0].dimensions?.[0], detail: ["TARGET"] }];
    const data = pivot(result, { axis: 0 });
    expect(data.categories[0].detail).toEqual(["TARGET"]);
    expect(data.categories[1].detail).toBeUndefined();
  });

  it("cuts a rate to the biggest instead of adding it up", () => {
    const data = foldRows(pivot(headcountByDepartment(9), { axis: 0 }), 6, false);
    expect(data.categories.map((c) => c.key)).not.toContain("__other");
  });

  it("keeps a hidden small group hidden, never a zero", () => {
    const data = pivot(headcountByDepartment(4), { axis: 0 });
    expect(data.series[0].values[3]).toEqual({ value: null, suppressed: true });
  });

  it("hides Other when a group folded into it is hidden, rather than adding it as zero", () => {
    const pivoted = pivot(headcountByDepartment(9), { axis: 0 });
    const values = pivoted.series[0].values.map((v, i) => (i >= 6 ? { value: null, suppressed: true } : v));
    const data = foldRows({ ...pivoted, series: [{ ...pivoted.series[0], values }] }, 6, true);
    expect(data.series[0].values[5]).toEqual({ value: null, suppressed: true });
  });

  it("says a run with no rows has nothing to show", () => {
    expect(hasNoData(emptyResult(), false)).toBe(true);
    expect(hasNoData(headcountByDepartment(), false)).toBe(false);
  });

  it("takes a run of zeros as empty only where a zero means nothing is wrong", () => {
    const zeros = headcountByDepartment();
    // The fixture's last department is hidden under the small-group rule, and a hidden figure is never empty.
    zeros.rows = zeros.rows.slice(0, -1).map((row) => ({ ...row, values: Object.fromEntries(Object.keys(row.values ?? {}).map((k) => [k, 0])) }));
    expect(hasNoData(zeros, false)).toBe(false);
    expect(hasNoData(zeros, true)).toBe(true);
  });

  it("compares a number with its value a year ago", () => {
    const chart = buildChart({}, headcountToday());
    expect(chart).toMatchObject({ kind: "NUMBER", value: { value: 128 }, change: { delta: 22, against: "YEAR_AGO" } });
  });
});
