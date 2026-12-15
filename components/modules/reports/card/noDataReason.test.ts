import type { ReportDefinition } from "@/api/modules/reports/dto";
import { noDataReason, noDataTitleKey, zeroIsEmpty } from "./noDataReason";

const lifecycle = (measure: string) =>
  ({ dataset: "LIFECYCLE", measures: [{ id: measure }] }) as unknown as ReportDefinition;

describe("why a report is empty", () => {
  it("says nothing is overdue, with nowhere to go, when overdue tasks count none", () => {
    expect(noDataReason(lifecycle("overdue_tasks"))).toEqual({ reason: "overdue" });
    expect(noDataTitleKey("overdue")).toBe("overdueTitle");
    expect(zeroIsEmpty(lifecycle("overdue_tasks"))).toBe(true);
    expect(zeroIsEmpty(lifecycle("finished_on_time"))).toBe(false);
  });

  it("keeps the finished-processes reason for the other lifecycle reports", () => {
    expect(noDataReason(lifecycle("processes_completed"))).toEqual({ reason: "lifecycle", place: "LIFECYCLE" });
    expect(noDataTitleKey("lifecycle")).toBe("title");
  });
});
