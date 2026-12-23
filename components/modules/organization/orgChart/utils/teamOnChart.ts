import { pathTo, type LayoutTree } from "@/components/modules/organization/orgChart/layout/orgLayout";

/**
 * What to unfold so a team shows. Somebody under another member stays folded behind them: the chart opens to where the
 * team begins.
 */
export const waysToTeam = (trees: LayoutTree[], members: ReadonlySet<string>): string[] => {
  const out = new Set<string>();
  for (const id of members) {
    const above = pathTo(trees, id).slice(0, -1);
    if (!above.some((one) => members.has(one))) above.forEach((one) => out.add(one));
  }
  return [...out];
};
