import { ForbiddenError } from "@/components/clients/exceptions";
import type { ReportDatasetDTO } from "@/api/modules/reports/dto";

const datasets = jest.fn();
jest.mock("@/api/modules/reports/services", () => ({
  hrisApiReportsService: { datasets: (...args: unknown[]) => datasets(...args) },
}));

import { runOperation } from "../registry";

const catalogue: ReportDatasetDTO = {
  dataset: "TIME_OFF",
  fields: [
    {
      id: "sys:department",
      label: "Department",
      type: "REF",
      multi: false,
      ref: "DEPARTMENT",
      group: "Organization",
      groupable: true,
      measurable: false,
      historic: true,
      sensitive: false,
      historyFrom: "2026-03-01",
      options: [{ value: "d1", label: "Finance" }],
    },
    {
      id: "attr:salary",
      label: "Salary",
      type: "MONEY",
      multi: false,
      groupable: false,
      measurable: true,
      historic: true,
      sensitive: true,
      reach: "PARTIAL",
    },
  ],
  measures: [{ id: "absence_days", label: "Absence days", input: "NONE", kind: "FLOW", percent: false }],
};

describe("list_report_fields", () => {
  beforeEach(() => datasets.mockReset());

  it("asks for the dataset named, PEOPLE by default, and says reach, history and the measure's kind", async () => {
    datasets.mockResolvedValue(catalogue);
    await runOperation("mcp", "list_report_fields", {});
    expect(datasets).toHaveBeenLastCalledWith("PEOPLE");
    const result = (await runOperation("mcp", "list_report_fields", { dataset: "TIME_OFF" })) as Record<string, unknown>;
    expect(datasets).toHaveBeenLastCalledWith("TIME_OFF");
    expect(result).toEqual({
      dataset: "TIME_OFF",
      fields: [
        {
          id: "sys:department",
          label: "Department",
          type: "REF",
          multi: false,
          groupable: true,
          measurable: false,
          historic: true,
          historyFrom: "2026-03-01",
          reach: null,
          buckets: null,
          options: [{ id: "d1", label: "Finance" }],
        },
        expect.objectContaining({ id: "attr:salary", reach: "PARTIAL", historyFrom: null }),
      ],
      measures: [{ id: "absence_days", label: "Absence days", kind: "FLOW", input: "NONE", percent: false }],
    });
  });

  it("answers a refusal as a result", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    datasets.mockRejectedValue(new ForbiddenError("Access denied", { status: 403, code: "E00403" }));
    expect(await runOperation("mcp", "list_report_fields", { dataset: "SALARY" })).toMatchObject({ error: { code: "E00403" } });
  });
});
