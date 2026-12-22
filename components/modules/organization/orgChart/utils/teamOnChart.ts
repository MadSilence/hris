import { pathTo, type LayoutTree } from "@/components/modules/organization/orgChart/layout/orgLayout";

/**
 * What to unfold so a team shows. Somebody under another member stays folded behind them: the chart opens to where the
 * team begins, and the line under it names who is further down.
 */
export const waysToTeam = (trees: LayoutTree[], members: ReadonlySet<string>): string[] => {
  const out = new Set<string>();
  for (const id of members) {
    const above = pathTo(trees, id).slice(0, -1);
    if (!above.some((one) => members.has(one))) above.forEach((one) => out.add(one));
  }
  return [...out];
};

/** The members no card shows right now, by the card whose folded branch holds them. */
export const foldedAway = (
  trees: LayoutTree[],
  members: ReadonlySet<string>,
  collapsed: ReadonlySet<string>,
): Map<string, string[]> => {
  const out = new Map<string, string[]>();
  for (const id of members) {
    const behind = pathTo(trees, id).slice(0, -1).find((one) => collapsed.has(one));
    if (behind) out.set(behind, [...(out.get(behind) ?? []), id]);
  }
  return out;
};
