import { ForbiddenError } from "@/components/clients/exceptions";
import type { ReportDriversDTO } from "@/api/modules/reports/dto";

const drivers = jest.fn();
jest.mock("@/api/modules/reports/services", () => ({
  hrisApiReportsService: {
    drivers: (...args: unknown[]) => drivers(...args),
    datasets: async () => ({ dataset: "PEOPLE", fields: [], measures: [] }),
  },
}));

import { runOperation } from "../registry";

const change: ReportDriversDTO = {
  measure: "headcount",
  label: "Headcount",
  from: "2026-01-01",
  to: "2026-06-30",
  previousFrom: null,
  before: 100,
  after: 112,
  delta: 12,
  drivers: [
    {
      field: "sys:department",
      label: "Department",
      top: [
        { value: "d1", label: "Engineering", before: 40, after: 50, delta: 10 },
        { value: null, label: null, before: 5, after: 7, delta: 2 },
      ],
    },
  ],
};

describe("explain_change", () => {
  beforeEach(() => drivers.mockReset());

  it("asks Java for the breakdown and gives its numbers as they came", async () => {
    drivers.mockResolvedValue(change);
    const result = await runOperation("mcp", "explain_change", {
      measure: { id: "avg", field: "attr:salary" },
      filters: ["sys:status:eq:ACTIVE"],
      from: "2026-01-01",
      to: "2026-06-30",
    });
    expect(drivers).toHaveBeenCalledWith({
      definition: {
        definitionVersion: 1,
        dataset: "PEOPLE",
        population: { filters: [{ field: "sys:status", op: "eq", value: "ACTIVE" }], includeInactive: false },
        measures: [{ id: "avg", field: "attr:salary" }],
      },
      measure: "avg:attr:salary",
      from: "2026-01-01",
      to: "2026-06-30",
    });
    expect(result).toEqual(change);
  });

  it("gives a money measure's change per currency, as it came", async () => {
    const byCurrency = [{ currency: "EUR", before: 100, after: 90, delta: -10 }, { currency: "GBP", before: null, after: 50, delta: null }];
    drivers.mockResolvedValue({
      ...change,
      before: null,
      after: null,
      delta: null,
      byCurrency,
      drivers: [{ field: "sys:office", label: "Office", top: [{ value: "o1", label: "Riga", currency: "EUR", before: 60, after: 40, delta: -20 }] }],
    });
    const result = await runOperation("mcp", "explain_change", { measure: { id: "headcount" }, from: "2026-01-01", to: "2026-06-30" });
    expect(result).toMatchObject({ before: null, byCurrency, drivers: [{ top: [{ currency: "EUR", delta: -20 }] }] });
  });

  it("refuses a date that is not a date before Java", async () => {
    expect(await runOperation("mcp", "explain_change", { measure: { id: "headcount" }, from: "January", to: "2026-06-30" })).toMatchObject({
      error: { code: "INVALID_ARGUMENTS" },
    });
    expect(drivers).not.toHaveBeenCalled();
  });

  it("answers a refusal as a result", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    drivers.mockRejectedValue(new ForbiddenError("Access denied", { status: 403, code: "E00403" }));
    expect(
      await runOperation("mcp", "explain_change", { measure: { id: "headcount" }, from: "2026-01-01", to: "2026-06-30" }),
    ).toMatchObject({ error: { code: "E00403" } });
  });
});
