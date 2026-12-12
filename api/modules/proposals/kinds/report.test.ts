import type { ReportResult } from "@/api/modules/reports/dto";

const run = jest.fn();
const create = jest.fn();
jest.mock("@/api/modules/reports/services", () => ({
  hrisApiReportsService: {
    run: (...a: unknown[]) => run(...a),
    create: (...a: unknown[]) => create(...a),
  },
}));

import { reportKind } from "./report";
import { summaryInEnglish } from "../english";
/** The card as its English reader sees it: the model, and an outside client. */
const shownPreview = async (args: Parameters<typeof reportKind.preview>[0]) => {
  const preview = await reportKind.preview(args);
  return { ...preview, ...summaryInEnglish(preview) };
};

const result: ReportResult = {
  shape: "AGGREGATE",
  columns: [
    { key: "sys:department", label: "Department", kind: "DIMENSION" },
    { key: "headcount", label: "Headcount", kind: "MEASURE" },
  ],
  rows: [
    { dimensions: [{ value: "d1", label: "Sales" }], values: { headcount: 12 } },
    { dimensions: [{ value: "d2", label: "Legal" }], values: { headcount: 3 }, suppressed: ["headcount"] },
  ],
};

const args = { name: "Headcount by department", measures: [{ id: "headcount" }], groupBy: [{ field: "sys:department" }] };

const definition = {
  definitionVersion: 1,
  dataset: "PEOPLE",
  population: { filters: [], includeInactive: false },
  shape: "AGGREGATE",
  groupBy: [{ field: "sys:department", bucket: null }],
  measures: [{ id: "headcount", field: null }],
  time: { mode: "LIVE", compareTo: null },
};

beforeEach(() => {
  jest.clearAllMocks();
  run.mockResolvedValue(result);
});

describe("propose_report", () => {
  it("runs the definition and shows a few of its figures", async () => {
    const card = await shownPreview(args);
    expect(run).toHaveBeenCalledWith({ ...definition, limit: 3 });
    expect(card.title).toBe("Save the report “Headcount by department”");
    expect(card.changes).toEqual([
      { name: "Name", from: "", to: "Headcount by department" },
      { name: "Sales", from: "", to: "Headcount: 12" },
      { name: "Legal", from: "", to: "Headcount: —" },
    ]);
  });

  it("is blocked for a definition that composes none", async () => {
    const card = await shownPreview({ ...args, from: "2026-01-01" });
    expect(card.blocked).toBe("A range needs both from and to.");
    expect(run).not.toHaveBeenCalled();
  });

  it("fingerprints what is saved, not today's numbers", async () => {
    const before = (await shownPreview(args)).fingerprint;
    run.mockResolvedValue({ ...result, rows: [] });
    expect((await shownPreview(args)).fingerprint).toBe(before);
  });

  it("saves the definition under its name", async () => {
    await reportKind.apply(args);
    expect(create).toHaveBeenCalledWith({ name: "Headcount by department", description: null, definition });
  });
});
