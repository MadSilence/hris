import { branchOf, withDepartmentBranches } from "./departmentBranches";

const units = [
  { id: "eng", parentId: null },
  { id: "backend", parentId: "eng" },
  { id: "api", parentId: "backend" },
  { id: "sales", parentId: null },
];

describe("a department in noddo AI's filters is its branch", () => {
  it("walks every unit under the named ones", () => {
    expect(branchOf(["eng"], units).sort()).toEqual(["api", "backend", "eng"]);
  });

  it("asks the backend for the subtree on a positive condition, without reading the tree", async () => {
    const read = jest.fn();
    await expect(withDepartmentBranches([{ field: "sys:department", op: "eq", value: "eng" }], read)).resolves.toEqual([
      { field: "sys:department", op: "in_subtree", value: null, values: ["eng"] },
    ]);
    expect(read).not.toHaveBeenCalled();
  });

  it("spells the branch out for a negation, and leaves other fields alone", async () => {
    const office = { field: "sys:office", op: "eq" as const, value: "o1" };
    const [dept, other] = await withDepartmentBranches(
      [{ field: "sys:department", op: "not_in", values: ["eng"] }, office],
      async () => units,
    );
    expect(dept.op).toBe("not_in");
    expect([...(dept.values ?? [])].sort()).toEqual(["api", "backend", "eng"]);
    expect(other).toBe(office);
  });
});
