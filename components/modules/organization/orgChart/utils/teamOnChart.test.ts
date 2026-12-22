import type { LayoutTree } from "@/components/modules/organization/orgChart/layout/orgLayout";
import { foldedAway, waysToTeam } from "./teamOnChart";

const node = (id: string, ...children: LayoutTree[]): LayoutTree => ({ id, children });
const trees = [node("ceo", node("cto", node("lead", node("dev"), node("qa"))), node("cro", node("rep")))];

describe("a team on the people chart", () => {
  it("opens the way to each member, and stops at a member somebody else is under", () => {
    expect(waysToTeam(trees, new Set(["lead", "dev", "rep"])).sort()).toEqual(["ceo", "cro", "cto"]);
  });

  it("names who is behind which folded card, the topmost one", () => {
    const folded = foldedAway(trees, new Set(["lead", "dev", "qa", "rep"]), new Set(["lead", "cro"]));
    expect([...folded]).toEqual([
      ["lead", ["dev", "qa"]],
      ["cro", ["rep"]],
    ]);
  });

  it("says nothing of a member who is not in the tree", () => {
    expect(foldedAway(trees, new Set(["gone"]), new Set(["ceo"])).size).toBe(0);
    expect(waysToTeam(trees, new Set(["gone"]))).toEqual([]);
  });
});
