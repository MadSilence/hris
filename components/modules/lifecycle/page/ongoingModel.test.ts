import { aProcessSummary } from "@/test/fixtures/lifecycleProcess";
import { groupByMonth, START_FIELD, TEAM_FIELD, visibleProcesses } from "./ongoingModel";

const anna = aProcessSummary({ id: "anna", targetTeam: "Design", anchorDate: "2026-12-07" });
const tom = aProcessSummary({ id: "tom", target: { id: "tom", name: "Tom Hall" }, targetTeam: "Engineering", anchorDate: "2027-01-04", mine: true });
const rows = [anna, tom];
const ids = (list: { id: string }[]) => list.map((p) => p.id);

describe("the Ongoing list", () => {
  it("narrows by Mine, by the search and by Team and Start date", () => {
    expect(ids(visibleProcesses(rows, { query: "", mine: true, filters: [] }))).toEqual(["tom"]);
    expect(ids(visibleProcesses(rows, { query: "anna", mine: false, filters: [] }))).toEqual(["anna"]);
    expect(ids(visibleProcesses(rows, { query: "", mine: false, filters: [{ field: TEAM_FIELD, op: "in", values: ["Engineering"] }] }))).toEqual(["tom"]);
    expect(ids(visibleProcesses(rows, {
      query: "",
      mine: false,
      filters: [{ field: START_FIELD, op: "between", value: "2027-01-01", valueTo: "2027-01-31" }],
    }))).toEqual(["tom"]);
  });

  it("groups finished processes by the month they closed, the latest first", () => {
    const groups = groupByMonth([
      aProcessSummary({ id: "nov", closedAt: "2026-11-30T10:00:00Z" }),
      aProcessSummary({ id: "dec", closedAt: "2026-12-09T10:00:00Z" }),
    ]);
    expect(groups.map((g) => g.month)).toEqual(["2026-12", "2026-11"]);
  });

  it("puts a process finished around midnight in the reader's month", () => {
    const groups = groupByMonth([new Date(2026, 11, 1, 0, 30), new Date(2026, 10, 30, 23, 30)].map((at, i) =>
      aProcessSummary({ id: `p${i}`, closedAt: at.toISOString() })));
    expect(groups.map((g) => g.month)).toEqual(["2026-12", "2026-11"]);
  });
});
