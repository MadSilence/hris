import type { ReportTemplateDTO } from "@/api/modules/reports/dto";
import { categoryOfSaved, categoryOfSlug, categorySlug, matchesQuery, readyReportsFrom } from "./readyReports";

const template = (key: string, extra: Partial<ReportTemplateDTO> = {}): ReportTemplateDTO => ({
  key,
  version: 1,
  ref: `${key}@1`,
  code: "P1",
  category: "PEOPLE",
  order: 1,
  overview: true,
  chart: "BAR",
  available: true,
  title: key,
  summary: "",
  name: key,
  description: null,
  definition: { dataset: "PEOPLE", measures: [{ id: "headcount" }] },
  noData: false,
  ...extra,
});

describe("ready reports from the gallery", () => {
  it("takes the category and order the gallery sends, in the page's order", () => {
    const reports = readyReportsFrom([
      template("report.pay", { category: "PAY" }),
      template("report.second", { order: 2 }),
      template("report.time-off", { category: "TIME_OFF" }),
      template("report.first", { order: 1 }),
    ]);
    expect(reports.map((r) => [r.key, r.category])).toEqual([
      ["report.first", "PEOPLE"],
      ["report.second", "PEOPLE"],
      ["report.time-off", "TIME_OFF"],
      ["report.pay", "PAY"],
    ]);
  });

  it("lists nothing the engine cannot count here", () => {
    expect(readyReportsFrom([template("report.a", { available: false, definition: null })])).toEqual([]);
  });

  it("makes the gallery's chart the definition's hint", () => {
    const [report] = readyReportsFrom([template("report.a", { chart: "DONUT" })]);
    expect(report.definition.chart).toEqual({ type: "DONUT" });
  });

  it("keeps a report with no data yet, with where it is entered", () => {
    const [report] = readyReportsFrom([template("report.a", { noData: true, fillAt: "PROFILES" })]);
    expect(report).toMatchObject({ noData: true, fillAt: "PROFILES" });
  });

  it("gives a copy of a ready report its category, and anything else the one its measures suggest", () => {
    const ready = readyReportsFrom([template("report.hires", { category: "HIRING" })]);
    const leavers = { dataset: "PEOPLE" as const, measures: [{ id: "turnover_rate" }] };
    expect(categoryOfSaved({ templateKey: "report.hires", definition: leavers }, ready)).toBe("HIRING");
    expect(categoryOfSaved({ definition: leavers }, ready)).toBe("LEAVING");
  });

  it("turns a category into its address and back", () => {
    expect(categorySlug("TIME_OFF")).toBe("time-off");
    expect(categoryOfSlug("time-off")).toBe("TIME_OFF");
    expect(categoryOfSlug("nope")).toBeNull();
  });

  it("finds a report by its words in any order", () => {
    expect(matchesQuery("Headcount by department", "department head")).toBe(true);
    expect(matchesQuery("Headcount by department", "salary")).toBe(false);
  });
});
