import type { AttendanceReportRow } from "@/models/attendance";
import { partialMock } from "@/test/types";
import { groupRows } from "./groupRows";

const row = (id: string, group: AttendanceReportRow["group"] = null) =>
  partialMock<AttendanceReportRow>({ person: partialMock({ id }), group });

describe("the attendance grid's groups", () => {
  const design = { id: "d", name: "design", people: 30 };
  const engineering = { id: "e", name: "Engineering", people: 1 };
  const none = { id: null, name: null, people: 2 };

  it("is one block in the order the rows came when not grouped", () => {
    const groups = groupRows([row("2"), row("1")]);
    expect(groups.map((g) => [g.key, g.rows.map((r) => r.person.id)])).toEqual([["all", ["2", "1"]]]);
  });

  it("keeps the server's groups, order and counts, with a person under each of theirs", () => {
    const groups = groupRows([row("1", design), row("2", design), row("1", engineering), row("3", none)]);
    expect(groups.map((g) => [g.key, g.name, g.count, g.rows.map((r) => r.person.id)])).toEqual([
      ["d", "design", 30, ["1", "2"]],
      ["e", "Engineering", 1, ["1"]],
      ["none", null, 2, ["3"]],
    ]);
  });

  it("continues a group over a page without a row twice", () => {
    const groups = groupRows([row("1", design), row("2", design), row("2", design), row("4", design)]);
    expect(groups).toHaveLength(1);
    expect(groups[0].rows.map((r) => r.person.id)).toEqual(["1", "2", "4"]);
  });
});
