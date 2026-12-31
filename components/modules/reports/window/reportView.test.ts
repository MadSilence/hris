import type { ReportDatasetDTO, ReportDefinition, ReportResult } from "@/api/modules/reports/dto";
import { headcountByDepartment } from "@/test/fixtures/reportResults";
import { applyView, engineNotes, isViewChanged, opensPeople, quickChanges, resultInCurrency, runPlan } from "./reportView";

const byDepartment: ReportDefinition = {
  dataset: "PEOPLE",
  groupBy: [{ field: "sys:department" }],
  measures: [{ id: "headcount" }],
  time: { mode: "LIVE", compareTo: { relative: "SAME_DATE_LAST_YEAR" } },
};

const dataset: ReportDatasetDTO = {
  dataset: "PEOPLE",
  measures: [],
  fields: [
    { id: "sys:department", label: "Department", type: "REF", ref: "DEPARTMENT", multi: false, groupable: true, measurable: false, historic: true, sensitive: false },
    { id: "sys:office", label: "Office", type: "REF", ref: "OFFICE", multi: false, groupable: true, measurable: false, historic: true, sensitive: false },
    { id: "sys:person", label: "Person", type: "REF", ref: "PERSON", multi: false, groupable: true, measurable: false, historic: false, sensitive: false },
    { id: "attr:skills", label: "Skills", type: "OPTION", multi: true, groupable: true, measurable: false, historic: false, sensitive: false },
  ],
};

const money = (): ReportResult => ({
  shape: "AGGREGATE",
  columns: [
    { key: "department", label: "Department", kind: "DIMENSION" },
    { key: "monthly_salary", label: "Payroll", kind: "MEASURE" },
  ],
  rows: [
    {
      key: ["eng"],
      dimensions: [{ value: "eng", label: "Engineering" }],
      values: { monthly_salary: [{ currency: "EUR", amount: 900 }, { currency: "PLN", amount: 4000 }] },
    },
  ],
  totals: { values: { monthly_salary: [{ currency: "EUR", amount: 900 }, { currency: "PLN", amount: 4000 }] } },
});

describe("a quick look at a report", () => {
  it("splits by another field without touching the rest of the report", () => {
    const next = applyView(byDepartment, { split: "sys:office" }, "2026-12-10");
    expect(next.groupBy).toEqual([{ field: "sys:office" }]);
    expect(next.time).toBe(byDepartment.time);
    expect(byDepartment.groupBy).toEqual([{ field: "sys:department" }]);
  });

  it("moves the date and keeps what it is compared with", () => {
    expect(applyView(byDepartment, { date: "END_OF_LAST_MONTH" }, "2026-12-10").time).toEqual({
      mode: "AS_OF",
      asOf: { relative: "END_OF_LAST_MONTH" },
      range: null,
      compareTo: { relative: "SAME_DATE_LAST_YEAR" },
    });
    expect(applyView(byDepartment, { date: { date: "2026-06-30" } }, "2026-12-10").time?.asOf).toEqual({ date: "2026-06-30" });
  });

  it("counts a period ending today from the chosen start", () => {
    const flow: ReportDefinition = { ...byDepartment, time: { mode: "RANGE", range: { step: "MONTH" } } };
    expect(applyView(flow, { range: "LAST_3_MONTHS" }, "2026-12-10").time?.range).toEqual({
      from: { date: "2026-09-10" },
      to: { relative: "TODAY" },
      step: "MONTH",
    });
  });

  it("runs a saved report under its own id when only the time changed, and as a definition after a new split", () => {
    expect(runPlan(byDepartment, {}, "2026-12-10")).toEqual({ kind: "SAVED", time: null });
    expect(runPlan(byDepartment, { date: "END_OF_LAST_YEAR" }, "2026-12-10")).toMatchObject({ kind: "SAVED", time: { mode: "AS_OF" } });
    expect(runPlan(byDepartment, { split: "sys:office" }, "2026-12-10").kind).toBe("UNSAVED");
  });

  it("does not count a currency as a changed view", () => {
    expect(isViewChanged({ currency: "PLN" })).toBe(false);
    expect(isViewChanged({ split: "sys:office" })).toBe(true);
  });

  it("offers a split only among single-valued names, never the person", () => {
    const options = quickChanges(byDepartment, headcountByDepartment(), dataset);
    expect(options.split.map((f) => f.id)).toEqual(["sys:department", "sys:office"]);
    expect(options.date).toBe(true);
    expect(options.range).toBe(false);
  });

  it("offers nothing to split a report with no names by", () => {
    expect(quickChanges({ ...byDepartment, groupBy: [] }, undefined, dataset).split).toEqual([]);
  });
});

describe("who the report is for", () => {
  const narrowed: ReportDefinition = {
    dataset: "PEOPLE",
    shape: "AGGREGATE",
    population: { filters: [{ field: "sys:office", op: "in", values: ["o1"] }], includeInactive: false },
    groupBy: [{ field: "sys:department" }],
    measures: [{ id: "headcount" }],
  };

  it("offers Everyone against the saved people, and counts everyone as an unsaved run, leavers as saved", () => {
    expect(quickChanges(narrowed, undefined, undefined).somePeople).toBe(true);
    expect(quickChanges({ ...narrowed, population: null }, undefined, undefined).somePeople).toBe(false);
    expect(isViewChanged({ everyone: true })).toBe(true);
    const plan = runPlan(narrowed, { everyone: true }, "2026-12-10");
    expect(plan.kind === "UNSAVED" && plan.definition.population).toEqual({ filters: [], includeInactive: false });
  });
});

describe("money in several currencies", () => {
  it("lists the currencies, the one with the most money first", () => {
    expect(quickChanges(byDepartment, money(), dataset).currencies).toEqual(["PLN", "EUR"]);
  });

  it("keeps only the chosen currency — nothing is converted or added across currencies", () => {
    const eur = resultInCurrency(money(), "EUR");
    expect(eur.rows[0].values?.monthly_salary).toEqual([{ currency: "EUR", amount: 900 }]);
    expect(eur.totals?.values?.monthly_salary).toEqual([{ currency: "EUR", amount: 900 }]);
    expect(resultInCurrency(money(), null)).toEqual(money());
  });
});

describe("the engine's own lines", () => {
  it("says a report was narrowed, a field left out, and a date read before a field's history", () => {
    const result: ReportResult = {
      shape: "AGGREGATE",
      asOf: "2026-10-01",
      columns: [],
      rows: [],
      narrowedBy: [{ field: "attr:salary", includedCount: 12, excludedCount: 30 }],
      droppedFields: ["attr:gender"],
      coverage: [
        { field: "sys:level", from: "2026-11-01" },
        { field: "sys:department", from: "2025-01-01" },
      ],
    };
    const label = (f: string) => ({ "attr:salary": "Salary", "attr:gender": "Gender", "sys:level": "Level" })[f] ?? f;
    expect(engineNotes(result, label)).toEqual([
      { kind: "NARROWED", field: "Salary", count: 12 },
      { kind: "LEFT_OUT", field: "Gender" },
      { kind: "NO_HISTORY", field: "Level", from: "2026-11-01" },
    ]);
  });

  it("counts the left-out fields it has no name for instead of showing their ids", () => {
    const result: ReportResult = {
      shape: "TABLE",
      asOf: "2026-10-01",
      columns: [],
      rows: [],
      droppedFields: ["sys:employment_type", "attr:gender", "sys:office"],
    };
    expect(engineNotes(result, (f) => (f === "attr:gender" ? "Gender" : f))).toEqual([
      { kind: "LEFT_OUT", field: "Gender" },
      { kind: "LEFT_OUT_UNNAMED", count: 2 },
    ]);
  });

  it("names a module's own reach by its data, not as a field", () => {
    const result: ReportResult = {
      shape: "AGGREGATE",
      asOf: "2026-10-01",
      columns: [],
      rows: [],
      narrowedBy: [{ field: "dataset:TIME_OFF", includedCount: 7, excludedCount: 48 }],
    };
    expect(engineNotes(result, (f) => f)).toEqual([{ kind: "NARROWED_DATASET", dataset: "TIME_OFF", count: 7 }]);
  });
});

describe("groups past the limit, and numbers that open people", () => {
  const result: ReportResult = { shape: "AGGREGATE", columns: [], rows: [] };

  it("says how many groups are only in the total", () => {
    expect(engineNotes({ ...result, groupsNotShown: 7 }, (f) => f)).toEqual([{ kind: "GROUPS_NOT_SHOWN", count: 7 }]);
    expect(engineNotes(result, (f) => f)).toEqual([]);
  });

  it("opens people where the engine can name them", () => {
    expect(opensPeople(byDepartment, result)).toBe(true);
    expect(opensPeople(byDepartment, { ...result, shape: "FLOW" })).toBe(true);
    expect(opensPeople(byDepartment, { ...result, shape: "SERIES" })).toBe(false);
    expect(opensPeople({ ...byDepartment, dataset: "PUBLIC_HOLIDAYS" }, result)).toBe(false);
  });
});
