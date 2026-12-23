import type { LayoutTree } from "@/components/modules/organization/orgChart/layout/orgLayout";
import { waysToTeam } from "./teamOnChart";

const node = (id: string, ...children: LayoutTree[]): LayoutTree => ({ id, children });
const trees = [node("ceo", node("cto", node("lead", node("dev"), node("qa"))), node("cro", node("rep")))];

describe("a team on the people chart", () => {
  it("opens the way to each member, and stops at a member somebody else is under", () => {
    expect(waysToTeam(trees, new Set(["lead", "dev", "rep"])).sort()).toEqual(["ceo", "cro", "cto"]);
  });

  it("opens nothing for a member who is not in the tree", () => {
    expect(waysToTeam(trees, new Set(["gone"]))).toEqual([]);
  });
});
