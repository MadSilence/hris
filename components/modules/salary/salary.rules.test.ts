import { clearLabels, percentLabelPlacement, salaryAxis, scheduledLabelAnchor, scheduledLabelBox, visibleLabels } from "./lib/chartAxis";
import { formatAxisMoney, formatAxisMoneyTicks, formatHours, formatMoney, formatPercent, hiddenMoney, sumByCurrency } from "./lib/money";
import { orderCurrencies } from "./components/CurrencyMenu";
import { byPeople } from "./components/CurrencyPills";
import { parseAmount } from "./components/MoneyInput";
import { changePercent } from "./profile/ChangeSalaryDialog";
import { PAYMENTS_A_YEAR, parsePercent, percentPayment } from "./profile/ExtraDialog";
import { unitsFor } from "./profile/SalaryPanel";
import { chartPoints } from "./profile/PeriodAndHistory";
import { currencyBreaks } from "./payPeriods/PayPeriodsDialog";
import { groupSalaryRows, availableSalaryGroupings } from "./page/salaryGrouping";
import { salaryViewFromParams } from "./page/useSalaryPageView";
import type { SalaryHistoryPointDTO, SalaryOverviewDTO, SalaryPersonDTO } from "@/models/salary";

/** The Salary history's axis: own min/max with room, 3–5 round steps, never from zero. */
describe("salaryAxis", () => {
  const ROUND = [1, 2, 2.5, 5];
  const isRound = (step: number) => ROUND.some((n) => Math.abs(step / 10 ** Math.floor(Math.log10(step / n)) - n) < 1e-9);

  it.each([
    [[3300, 3500, 3800, 4200], [3000, 3500, 4000, 4500]],
    [[3300, 3500, 3800, 4200, 4500], [3000, 3500, 4000, 4500, 5000]],
  ])("draws %j on the board's axis", (values, ticks) => {
    expect(salaryAxis(values).ticks).toEqual(ticks);
  });

  it.each([
    [[3300, 4200]],
    [[27, 28, 30]],
    [[1800, 2000, 2400, 3000, 3200, 4200]],
    [[85000, 87900]],
    [[4200]],
    [[0.5, 0.7]],
  ])("keeps %j between 3 and 5 round steps with room, never from zero", (values) => {
    const axis = salaryAxis(values);
    expect(axis.ticks.length).toBeGreaterThanOrEqual(3);
    expect(axis.ticks.length).toBeLessThanOrEqual(5);
    expect(isRound(axis.step)).toBe(true);
    expect(axis.min).toBeLessThan(Math.min(...values));
    expect(axis.max).toBeGreaterThan(Math.max(...values));
    if (Math.min(...values) > axis.step * 2) expect(axis.min).toBeGreaterThan(0);
  });

  it("puts a percentage beside its riser under the higher step, never on a line", () => {
    const xs = [50, 200, 230, 400];
    const ys = [120, 115, 110, 130];
    // A short rise: right of the riser, below the new step's line — not halfway up the riser.
    expect(percentLabelPlacement(xs, ys, 1, true)).toBeNull();
    expect(percentLabelPlacement([50, 200, 400], [120, 115, 110], 1, true)).toEqual({ x: 206, y: 128 });
    // A fall: left of the riser, under the step before it, its room starting 44 + 6 before the riser.
    expect(percentLabelPlacement(xs, ys, 3, false)).toEqual({ x: 350, y: 123 });
    // The current one shows even when crowded.
    expect(percentLabelPlacement([50, 60], [120, 110], 1, true)).toEqual({ x: 66, y: 123 });
    expect(percentLabelPlacement(xs, ys, 0, true)).toBeNull();
  });

  it("skips colliding labels and always keeps the current one", () => {
    expect(visibleLabels([0, 100, 120, 300, 310], 60, 4)).toEqual([true, true, false, false, true]);
    expect(visibleLabels([0, 10, 20], 60, 2)).toEqual([false, false, true]);
  });
});

describe("money as Salary writes it", () => {
  it("writes whole amounts to the nearest unit; cents only when asked and there are some; a real minus", () => {
    expect(formatMoney({ amount: 4200, currency: "EUR" }, { locale: "en-GB" })).toBe("€4,200");
    expect(formatMoney({ amount: 6690.92, currency: "EUR" }, { locale: "en-GB" })).toBe("€6,691");
    expect(formatMoney({ amount: 150.92, currency: "EUR" }, { locale: "en-GB", signed: true })).toBe("+€151");
    expect(formatMoney({ amount: -516.5, currency: "EUR" }, { locale: "en-GB", signed: true })).toBe("−€517");
    expect(formatMoney({ amount: -0.4, currency: "EUR" }, { locale: "en-GB", signed: true })).toBe("€0");
    expect(formatMoney({ amount: 24.25, currency: "EUR" }, { locale: "en-GB" })).toBe("€24");
    expect(formatMoney({ amount: 24.25, currency: "EUR" }, { locale: "en-GB", cents: true })).toBe("€24.25");
    expect(formatMoney({ amount: 4200, currency: "EUR" }, { locale: "en-GB", cents: true })).toBe("€4,200");
    expect(formatMoney({ amount: -420, currency: "EUR" }, { locale: "en-GB", signed: true })).toBe("−€420");
    expect(formatMoney({ amount: 97, currency: "EUR" }, { locale: "en-GB", signed: true })).toBe("+€97");
  });

  it("hides the figures and keeps the currency", () => {
    expect(hiddenMoney("EUR", { locale: "en-GB" })).toBe("€ ••••");
    expect(hiddenMoney("MDL", { locale: "en-GB" })).toBe("MDL ••••");
  });

  it("writes the axis, the percentages and the hours as the boards do", () => {
    expect(formatAxisMoney(3500, "EUR", "en-GB")).toBe("€3.5k");
    expect(formatAxisMoney(3000, "EUR", "en-GB")).toBe("€3k");
  });

  it("gives close axis steps a second decimal rather than two equal labels", () => {
    expect(formatAxisMoneyTicks([2750, 2800, 2850, 2900, 2950], "EUR", "en-GB")).toEqual([
      "€2.75k",
      "€2.8k",
      "€2.85k",
      "€2.9k",
      "€2.95k",
    ]);
    expect(formatAxisMoneyTicks([3000, 3500, 4000], "EUR", "en-GB")).toEqual(["€3k", "€3.5k", "€4k"]);
    expect(formatPercent(10.5, "en-GB")).toBe("10.5%");
    expect(formatPercent(-7, "en-GB")).toBe("7%");
    expect(formatHours(3555)).toBe("59:15");
  });

  it("never adds two currencies", () => {
    expect(
      sumByCurrency([
        { amount: 1, currency: "EUR" },
        { amount: 2, currency: "MDL" },
        { amount: 3, currency: "EUR" },
      ]),
    ).toEqual([
      { amount: 4, currency: "EUR" },
      { amount: 2, currency: "MDL" },
    ]);
  });

  it("reads a typed amount", () => {
    expect(parseAmount("4,500")).toBe(4500);
    expect(parseAmount("4 500,50")).toBe(4500.5);
    expect(parseAmount("85000")).toBe(85000);
    expect(parseAmount("0")).toBeNull();
    expect(parseAmount("12.345")).toBeNull();
    expect(parsePercent("10")).toBe(10);
    expect(parsePercent("1001")).toBeNull();
  });
});

/** Euro and US dollar first, the rest A–Z by code; the Russian rouble never offered. */
describe("the currency menu's order", () => {
  it("puts EUR and USD first and the rest A–Z by code", () => {
    const { first, rest } = orderCurrencies(["GBP", "USD", "AED", "EUR", "CHF"], "en");
    expect(first.map((o) => o.code)).toEqual(["EUR", "USD"]);
    expect(rest.map((o) => o.code)).toEqual(["AED", "CHF", "GBP"]);
    expect(first[1].name).toBe("US dollar");
  });

  it("never offers RUB, whatever list it is handed", () => {
    const { first, rest } = orderCurrencies(["RUB", "EUR", "MDL"], "en");
    expect([...first, ...rest].map((o) => o.code)).not.toContain("RUB");
  });

  it("finds a currency by its code or its name (“le” finds lev and leu)", () => {
    const { rest } = orderCurrencies(["BGN", "MDL", "RON", "GBP"], "en", "le");
    expect(rest.map((o) => o.code)).toEqual(["BGN", "MDL", "RON"]);
  });

  it("orders currencies by people, then by code (pills, totals)", () => {
    expect(byPeople([{ currency: "USD", people: 3 }, { currency: "MDL", people: 3 }, { currency: "EUR", people: 12 }]).map((c) => c.currency)).toEqual([
      "EUR",
      "MDL",
      "USD",
    ]);
  });
});

describe("the tab's rules", () => {
  it("rounds a change's percentage half-up to one decimal, as the server does", () => {
    expect(changePercent(4200, 4500)).toBe(7.1);
    expect(changePercent(3800, 4200)).toBe(10.5);
    expect(changePercent(3500, 3300)).toBe(-5.7);
  });

  it("sums an extra a year and works out a percentage at today's salary", () => {
    expect(120 * PAYMENTS_A_YEAR.MONTH).toBe(1440);
    expect(percentPayment(10, "YEARLY", 4200) * PAYMENTS_A_YEAR.YEAR).toBe(5040);
    expect(percentPayment(10, "MONTHLY", 4200)).toBe(420);
  });

  const overview = (over: Partial<SalaryOverviewDTO>): Pick<SalaryOverviewDTO, "current" | "hourly"> => ({
    current: { id: "s", amount: 4200, currency: "EUR", basis: "MONTH", effectiveFrom: "2026-04-01", reason: null, note: null, createdBy: null, createdAt: null, version: 0 },
    hourly: null,
    ...over,
  });

  it("offers Hour only with hourly data, first for an hourly person, never on one's own salaried view", () => {
    expect(unitsFor(overview({}), false)).toEqual(["MONTH", "YEAR"]);
    expect(unitsFor(overview({ hourly: { amount: 24.25, currency: "EUR" } }), false)).toEqual(["MONTH", "YEAR", "HOUR"]);
    expect(unitsFor(overview({ hourly: { amount: 24.25, currency: "EUR" } }), true)).toEqual(["MONTH", "YEAR"]);
    const hourly = overview({});
    expect(unitsFor({ ...hourly, current: hourly.current && { ...hourly.current, basis: "HOUR" } }, false)).toEqual(["HOUR", "MONTH", "YEAR"]);
  });

  it("charts the salary in its current currency only — never one axis over two currencies", () => {
    const point = (effectiveFrom: string, amount: number, currency: string, scheduled = false): SalaryHistoryPointDTO => ({
      effectiveFrom,
      amount,
      currency,
      basis: "MONTH",
      kind: "RAISE",
      percent: 5,
      scheduled,
    });
    const points = chartPoints([point("2024-01-01", 4000, "EUR"), point("2025-10-01", 85000, "MDL"), point("2026-04-01", 88000, "MDL"), point("2027-01-01", 90000, "MDL", true)]);
    expect(points.map((p) => p.amount)).toEqual([85000, 88000, 90000]);
    expect(points[0].percent).toBeNull();
    expect(points[2].scheduled).toBe(true);
  });

  it("draws every change ahead as its own step, up to one in another currency", () => {
    const point = (effectiveFrom: string, amount: number, currency: string, scheduled = false): SalaryHistoryPointDTO => ({
      effectiveFrom,
      amount,
      currency,
      basis: "MONTH",
      kind: "RAISE",
      percent: 5,
      scheduled,
    });
    const history = [point("2026-04-01", 4200, "EUR"), point("2027-04-01", 4500, "EUR", true), point("2027-10-01", 4800, "EUR", true)];
    expect(chartPoints(history).map((p) => [p.amount, p.scheduled])).toEqual([
      [4200, false],
      [4500, true],
      [4800, true],
    ]);
    expect(chartPoints([...history, point("2028-01-01", 4000, "GBP", true)]).map((p) => p.amount)).toEqual([4200, 4500, 4800]);
    // A first salary dated ahead, then a raise after it: both dashed, the first without a percentage.
    const firstAhead = chartPoints([point("2027-04-01", 4500, "EUR", true), point("2027-10-01", 4800, "EUR", true)]);
    expect(firstAhead.map((p) => [p.amount, p.percent])).toEqual([
      [4500, null],
      [4800, 5],
    ]);
  });
});

describe("pay periods and the page", () => {
  it("marks where the currency changed between two periods, newest first", () => {
    const row = (periodStart: string, currency: string, salary: number) => ({ periodStart, currency, salary });
    expect(
      currencyBreaks([row("2026-10-01", "MDL", 9000), row("2026-09-01", "MDL", 9000), row("2026-08-01", "EUR", 4000), row("2026-07-01", "EUR", 4000)]),
    ).toEqual([null, null, "EUR", null]);
  });

  it("marks nothing for an extra paid in another currency beside the salary", () => {
    const row = (periodStart: string, currency: string, salary: number) => ({ periodStart, currency, salary });
    expect(
      currencyBreaks([
        row("2026-08-01", "GBP", 3920),
        row("2026-07-01", "EUR", 4580),
        row("2026-07-01", "GBP", 0),
        row("2026-06-01", "EUR", 4580),
        row("2026-06-01", "GBP", 0),
      ]),
    ).toEqual([null, "EUR", null, null, null]);
  });

  const person = (id: string, over: Partial<SalaryPersonDTO> = {}): SalaryPersonDTO => ({
    id,
    fullName: id,
    firstName: id,
    lastName: id,
    email: null,
    avatarUrl: null,
    department: null,
    teams: null,
    office: null,
    ...over,
  });

  it("groups by currency most people first, and by team with a person in each of their teams", () => {
    const rows = [
      { person: person("anna", { teams: [{ id: "d", name: "Design" }, { id: "s", name: "Sales" }] }), currency: "EUR" },
      { person: person("ion", { teams: [] }), currency: "MDL" },
      { person: person("kate", { teams: [{ id: "d", name: "Design" }] }), currency: "EUR" },
    ];
    expect(groupSalaryRows(rows, "CURRENCY").map((g) => [g.name, g.rows.length])).toEqual([
      ["EUR", 2],
      ["MDL", 1],
    ]);
    expect(groupSalaryRows(rows, "TEAM").map((g) => [g.name, g.rows.map((r) => r.person.id)])).toEqual([
      ["Design", ["anna", "kate"]],
      ["Sales", ["anna"]],
      [null, ["ion"]],
    ]);
  });

  it("offers a people dimension only when the rows carry it", () => {
    const withTeams = [{ person: person("a", { teams: [] }) }];
    expect(availableSalaryGroupings(withTeams)).toEqual(["CURRENCY", "TEAM"]);
    expect(availableSalaryGroupings([{ person: person("b") }])).toEqual(["CURRENCY"]);
  });

  it("reads the page's view from its address, defensively", () => {
    const view = salaryViewFromParams(new URLSearchParams("tab=salaries&currency=EUR&group=TEAM&unit=year&period=nope"));
    expect(view).toMatchObject({ tab: "SALARIES", currency: "EUR", grouping: "TEAM", unit: "YEAR", period: null });
    expect(salaryViewFromParams(new URLSearchParams("group=SALARY&currency=eur"))).toMatchObject({ grouping: null, currency: null, tab: "PAY_PERIOD" });
  });
});

describe("the scheduled change's label", () => {
  // Regression: "£4,170 scheduled · +1.7%" was written over the current "£4,100".
  const current = { left: 1006, right: 1070, y: 51 };
  it("ends at its dot when that clears the current amount", () => {
    expect(scheduledLabelAnchor({ x: 1300, y: 40 }, 150, current, 1500)).toBe("end");
  });
  it("starts after its dot when ending there would cover the current amount", () => {
    expect(scheduledLabelAnchor({ x: 1100, y: 42 }, 150, current, 1500)).toBe("start");
  });
  it("is not drawn when neither side has room", () => {
    expect(scheduledLabelAnchor({ x: 1100, y: 42 }, 150, current, 1180)).toBeNull();
  });
  it("is drawn at its dot when it sits on another line", () => {
    expect(scheduledLabelAnchor({ x: 1100, y: 10 }, 150, current, 1180)).toBe("end");
  });
  it("keeps off the label of the change scheduled before it", () => {
    const earlier = scheduledLabelBox({ x: 1300, y: 40 }, 150, "end");
    expect(scheduledLabelAnchor({ x: 1340, y: 30 }, 150, [current, earlier], 1500)).toBe("start");
    expect(scheduledLabelAnchor({ x: 1340, y: 30 }, 150, [current, earlier], 1400)).toBeNull();
    expect(scheduledLabelAnchor({ x: 1340, y: 15 }, 150, [current, earlier], 1400)).toBe("end");
  });
});

describe("the history's labels never touch", () => {
  const box = (left: number, top: number, w = 40, h = 10) => ({ left, right: left + w, top, bottom: top + h });

  it("drops a later label that would land on a kept one or on a dot, never the first", () => {
    const amount = box(100, 50);
    const changeUnderIt = box(120, 55, 30);
    const clear = box(300, 50);
    const onADot = box(400, 50);
    const dot = box(410, 52, 9, 9);

    expect(clearLabels([amount, changeUnderIt, clear, null, onADot], [dot])).toEqual([true, false, true, false, false]);
  });
});
