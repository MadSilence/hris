type OrgNode = { memberCount: number; children?: OrgNode[] | null };

/** The people in every unit beneath this one, its own left out. */
export const sumDescendantMembers = (node: OrgNode): number =>
  (node.children ?? []).reduce((total, child) => total + child.memberCount + sumDescendantMembers(child), 0);
