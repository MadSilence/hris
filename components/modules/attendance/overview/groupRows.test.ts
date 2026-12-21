import type { AttendanceReportRow } from "@/models/attendance";
import { partialMock } from "@/test/types";
import { groupRows } from "./groupRows";

const row = (id: string, firstName: string, lastName: string, teams?: { id: string; name: string }[]) =>
  partialMock<AttendanceReportRow>({ person: partialMock({ id, firstName, lastName }), teams });

describe("the attendance grid's groups", () => {
  const design = { id: "d", name: "design" };
  const engineering = { id: "e", name: "Engineering" };
  const rows = [
    row("1", "Oliver", "Hill", [engineering]),
    row("2", "anna", "Miller", [engineering, design]),
    row("3", "Kate", "Wilson"),
    row("4", "Inga", "Ruiz", [design]),
    row("5", "Emma", "Brown"),
  ];

  it("keeps the order the rows came in when not grouped", () => {
    expect(groupRows(rows, "none")[0].rows.map((r) => r.person.id)).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("puts teams A–Z whatever their case, people A–Z in each, and those in no team last", () => {
    const groups = groupRows(rows, "team");
    expect(groups.map((g) => g.name)).toEqual(["design", "Engineering", null]);
    expect(groups.map((g) => g.rows.map((r) => r.person.firstName))).toEqual([
      ["anna", "Inga"],
      ["anna", "Oliver"],
      ["Emma", "Kate"],
    ]);
  });

  it("puts departments A–Z, people A–Z in each, and those in no department last", () => {
    const sales = { id: "s", name: "Sales" };
    const finance = { id: "f", name: "finance" };
    const byDepartment = [
      partialMock<AttendanceReportRow>({ person: partialMock({ id: "1", firstName: "Oliver", lastName: "Hill" }), department: sales }),
      partialMock<AttendanceReportRow>({ person: partialMock({ id: "2", firstName: "Kate", lastName: "Wilson" }), department: null }),
      partialMock<AttendanceReportRow>({ person: partialMock({ id: "3", firstName: "anna", lastName: "Miller" }), department: sales }),
      partialMock<AttendanceReportRow>({ person: partialMock({ id: "4", firstName: "Inga", lastName: "Ruiz" }), department: finance }),
      partialMock<AttendanceReportRow>({ person: partialMock({ id: "5", firstName: "Emma", lastName: "Brown" }) }),
    ];
    const groups = groupRows(byDepartment, "department");
    expect(groups.map((g) => [g.key, g.name])).toEqual([["f", "finance"], ["s", "Sales"], ["none", null]]);
    expect(groups.map((g) => g.rows.map((r) => r.person.firstName))).toEqual([["Inga"], ["anna", "Oliver"], ["Emma", "Kate"]]);
  });

  it("groups by department regardless of the teams a person is in", () => {
    const sales = { id: "s", name: "Sales" };
    const groups = groupRows([partialMock<AttendanceReportRow>({
      person: partialMock({ id: "1", firstName: "Oliver", lastName: "Hill" }),
      teams: [{ id: "e", name: "Engineering" }, { id: "d", name: "design" }],
      department: sales,
    })], "department");
    expect(groups.map((g) => g.name)).toEqual(["Sales"]);
  });
});
