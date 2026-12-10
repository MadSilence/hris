import type { ReportResult } from "@/api/modules/reports/dto";
import { labelBlankGroups } from "./labelBlankGroups";

const result = (dimensions: ReportResult["rows"][number]["dimensions"][]) =>
  ({ rows: dimensions.map((d) => ({ key: [], dimensions: d, values: {} })) }) as unknown as ReportResult;

describe("the group of people whose field is empty", () => {
  it("is named", () => {
    const out = labelBlankGroups(result([[{ value: "MAN", label: "Man" }], [{}]]), "Not filled in");
    expect(out.rows.map((r) => r.dimensions?.[0]?.label)).toEqual(["Man", "Not filled in"]);
  });

  it("leaves a result with no empty group as it was", () => {
    const input = result([[{ value: "MAN", label: "Man" }]]);
    expect(labelBlankGroups(input, "Not filled in")).toBe(input);
  });
});
