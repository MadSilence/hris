import { BadRequestError, ForbiddenError } from "@/components/clients/exceptions";
import type { ReportColumn, ReportResult, ReportRow } from "@/api/modules/reports/dto";

const run = jest.fn();
const datasets = jest.fn();
jest.mock("@/api/modules/reports/services", () => ({
  hrisApiReportsService: { run: (...args: unknown[]) => run(...args), datasets: (...args: unknown[]) => datasets(...args) },
}));

import { NOT_VISIBLE } from "../operation";
import { runOperation } from "../registry";
import { CELL_LIMIT } from "./runReport";

type View = {
  rows: { group: unknown[]; values: Record<string, unknown>; people: number | null }[];
  totalRows: number;
  totalColumns: number;
  truncated: boolean;
  totals: unknown;
  people: number | null;
  narrowedBy: unknown[];
  coverage: unknown[];
  droppedFields: unknown[];
};

const columns: ReportColumn[] = [
  { key: "sys:department", label: "Department", kind: "DIMENSION" },
  { key: "headcount", label: "Headcount", kind: "MEASURE" },
  { key: "avg:attr:salary", label: "Average salary", kind: "MEASURE" },
];

const row = (i: number): ReportRow => ({
  key: [`d${i}`],
  dimensions: [{ value: `d${i}`, label: `Department ${i}` }],
  values: { headcount: 10 + i, "avg:attr:salary": [{ currency: "EUR", amount: 5000 }] },
  people: 10 + i,
});

const result = (rows: ReportRow[], extra: Partial<ReportResult> = {}): ReportResult => ({
  shape: "AGGREGATE",
  timeMode: "LIVE",
  columns,
  rows,
  totals: { values: { headcount: 999 }, people: 999 },
  total: 999,
  ...extra,
});

describe("run_report", () => {
  beforeEach(() => {
    run.mockReset();
    datasets.mockResolvedValue({ dataset: "PEOPLE", fields: [], measures: [] });
  });

  it("adds up the groups it cuts, and says no sum it cannot stand by", async () => {
    const adding = columns.map((c) => (c.key === "headcount" ? { ...c, additive: true } : c));
    const shown = Math.floor(CELL_LIMIT / 3);
    const rows = Array.from({ length: shown + 3 }, (_, i) => row(i));
    const sums = async (value: ReportResult) => {
      run.mockResolvedValue(value);
      return ((await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }] })) as { cutSums: unknown }).cutSums;
    };
    // An average of what was cut cannot be told from the groups' own.
    expect(await sums(result(rows, { columns: adding }))).toEqual({ headcount: 3 * 10 + 3 * shown + 3 });
    expect(await sums(result(rows, { columns: adding, groupsNotShown: 2 }))).toEqual({ headcount: null });
    const hidden = rows.map((r, i) => (i === shown ? { ...r, suppressed: ["headcount"] } : r));
    expect(await sums(result(hidden, { columns: adding }))).toEqual({ headcount: null });
  });

  it("sends a definition, never a query, built from the arguments", async () => {
    run.mockResolvedValue(result([]));
    await runOperation("mcp", "run_report", {
      dataset: "PEOPLE",
      measures: [{ id: "headcount" }, { id: "avg", field: "attr:salary" }],
      groupBy: [{ field: "sys:hire_date", bucket: "YEAR" }],
      filters: ["sys:office:in:o1,o2"],
      asOf: "2026-06-30",
      compareTo: "2025-06-30",
    });
    expect(run).toHaveBeenCalledWith({
      definitionVersion: 1,
      dataset: "PEOPLE",
      population: { filters: [{ field: "sys:office", op: "in", values: ["o1", "o2"] }], includeInactive: false },
      shape: "AGGREGATE",
      groupBy: [{ field: "sys:hire_date", bucket: "YEAR" }],
      measures: [
        { id: "headcount", field: null },
        { id: "avg", field: "attr:salary" },
      ],
      time: { mode: "AS_OF", asOf: { date: "2026-06-30" }, compareTo: { date: "2025-06-30" } },
      limit: 500,
    });
  });

  it("keeps at most 50 cells and says how many rows and columns the report had", async () => {
    run.mockResolvedValue(result(Array.from({ length: 40 }, (_, i) => row(i))));
    const view = (await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }] })) as View;
    expect(view.rows).toHaveLength(Math.floor(CELL_LIMIT / columns.length));
    expect(view.rows.length * columns.length).toBeLessThanOrEqual(CELL_LIMIT);
    expect(view).toMatchObject({ totalRows: 40, totalColumns: 3, truncated: true, people: 999 });
    // No page shows a report yet, so the model is given no address to send a person to.
    expect(view).not.toHaveProperty("link");
    expect(view.rows[0]).toEqual({
      group: [{ value: "d0", label: "Department 0" }],
      values: { headcount: 10, "avg:attr:salary": [{ currency: "EUR", amount: 5000 }] },
      people: 10,
    });
    expect(view.totals).toEqual({ group: [], values: { headcount: 999 }, people: 999 });
  });

  it("says aloud who the report could not count, where history starts, and a figure hidden for a small group", async () => {
    const small: ReportRow = { ...row(1), values: { headcount: null, "avg:attr:salary": null }, suppressed: ["avg:attr:salary"] };
    run.mockResolvedValue(
      result([small], {
        narrowedBy: [{ field: "attr:salary", includedCount: 12, excludedCount: 30 }],
        coverage: [{ field: "sys:department", from: "2026-03-01" }],
        droppedFields: ["attr:secret"],
      }),
    );
    const view = (await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }], asOf: "2026-01-31" })) as View;
    expect(view.narrowedBy).toEqual([{ field: "attr:salary", includedCount: 12, excludedCount: 30 }]);
    expect(view.coverage).toEqual([{ field: "sys:department", from: "2026-03-01" }]);
    expect(view.droppedFields).toEqual(["attr:secret"]);
    expect(view.rows[0].values).toEqual({ headcount: null, "avg:attr:salary": NOT_VISIBLE });
    expect(view.truncated).toBe(false);
  });

  it("counts the groups the report itself cut off", async () => {
    run.mockResolvedValue(result([row(0), row(1)], { groupsNotShown: 7 }));
    const view = (await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }] })) as View;
    expect(view).toMatchObject({ totalRows: 9, truncated: true, groupsNotShown: 7 });
  });

  it("says empty lists rather than leaving narrowing and coverage out", async () => {
    run.mockResolvedValue(result([row(0)]));
    const view = (await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }] })) as View;
    expect(view).toMatchObject({ narrowedBy: [], coverage: [], droppedFields: [] });
  });

  it("sends a range for a series, and refuses a date and a range together before Java", async () => {
    run.mockResolvedValue(result([]));
    await runOperation("mcp", "run_report", {
      shape: "SERIES",
      measures: [{ id: "headcount" }],
      from: "2026-01-01",
      to: "2026-06-30",
      step: "MONTH",
    });
    expect(run).toHaveBeenLastCalledWith(
      expect.objectContaining({
        shape: "SERIES",
        time: { mode: "RANGE", range: { from: { date: "2026-01-01" }, to: { date: "2026-06-30" }, step: "MONTH" }, compareTo: null },
      }),
    );
    run.mockClear();
    expect(
      await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }], asOf: "2026-01-01", from: "2026-01-01", to: "2026-02-01" }),
    ).toMatchObject({ error: { code: "INVALID_ARGUMENTS" } });
    expect(await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }], from: "2026-01-01" })).toMatchObject({
      error: { code: "INVALID_ARGUMENTS" },
    });
    expect(await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }], filters: ["sys:office"] })).toMatchObject({
      error: { code: "INVALID_ARGUMENTS" },
    });
    expect(await runOperation("mcp", "run_report", { measures: [{ id: "headcount", sql: "1" }] })).toMatchObject({
      error: { code: "INVALID_ARGUMENTS", message: 'Argument "measures": Unknown argument "sql"' },
    });
    expect(run).not.toHaveBeenCalled();
  });

  it("answers a refusal as a result", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    run.mockRejectedValue(new ForbiddenError("Access denied", { status: 403, code: "E00403" }));
    expect(await runOperation("mcp", "run_report", { measures: [{ id: "headcount" }] })).toMatchObject({ error: { code: "E00403" } });
  });

  it("names the dataset's measures when a measure is refused, so the next try is not another guess", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    run.mockRejectedValue(new BadRequestError("Unknown measure days for this dataset", { status: 400, code: "RP00005" }));
    datasets.mockResolvedValue({
      dataset: "TIME_OFF",
      fields: [],
      measures: [
        { id: "requests", label: "Requests", kind: "FLOW" },
        { id: "on_leave", label: "On leave", kind: "STOCK" },
      ],
    });

    const out = await runOperation("panel", "run_report", { dataset: "TIME_OFF", measures: [{ id: "days" }] });

    expect(datasets).toHaveBeenCalledWith("TIME_OFF");
    expect(out).toMatchObject({ error: { code: "RP00005", message: expect.stringContaining("requests (flow), on_leave (stock)") } });
  });
});
