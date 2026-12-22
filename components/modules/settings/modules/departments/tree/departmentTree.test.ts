import type { DepartmentTreeNode } from "@/models/departments";
import { canGoInside, flatten, liveTree, treeRows, wayTo } from "./departmentTree";

const node = (id: string, children: DepartmentTreeNode[] = [], status = "ACTIVE") =>
  ({ id, name: id, status, parentId: null, children, lead: null, memberCount: 0, totalPeople: 0, version: 0 }) as unknown as DepartmentTreeNode;

const tree = [
  node("Corporate", [node("Finance"), node("Old", [], "ARCHIVED")]),
  node("Technology", [node("Engineering", [node("Backend"), node("Frontend")])]),
];
const names = (rows: ReturnType<typeof treeRows>) => rows.map((row) => `${row.depth} ${row.node.id}`);

describe("the tree of departments", () => {
  it("shows what is open and nothing below what is folded", () => {
    expect(names(treeRows(tree, new Set(["Technology"])))).toEqual(["0 Corporate", "0 Technology", "1 Engineering"]);
  });

  it("finds a department with the way down to it, folded or not", () => {
    expect(names(treeRows(tree, new Set(), "FRONT"))).toEqual(["0 Technology", "1 Engineering", "2 Frontend"]);
    expect(treeRows(tree, new Set(), "nowhere")).toEqual([]);
  });

  it("leaves out the archived, and a department with everything inside it", () => {
    expect(flatten(liveTree(tree, "Engineering")).map((one) => one.id)).toEqual(["Corporate", "Finance", "Technology"]);
  });

  it("knows the way from the top", () => {
    expect(wayTo(tree, "Backend").map((one) => one.id)).toEqual(["Technology", "Engineering", "Backend"]);
    expect(wayTo(tree, "gone")).toEqual([]);
  });

  it("refuses a department inside itself, its own branch, or where it already is", () => {
    expect(canGoInside(tree, "Engineering", "Corporate")).toBe(true);
    expect(canGoInside(tree, "Engineering", "Engineering")).toBe(false);
    expect(canGoInside(tree, "Engineering", "Backend")).toBe(false);
    expect(canGoInside(tree, "Engineering", "Technology")).toBe(false);
  });
});
