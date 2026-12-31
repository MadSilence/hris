import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";
import { displayName } from "@/models/user/personName";
import { compareNames } from "@/lib/compareNames";

export interface OrgTreeNode {
  id: string;
  user: OrgChartUser;
  children: OrgTreeNode[];
}

export interface OrgForest {
  /** The top person's tree first, then every other tree: someone with reports, or whose manager the reader cannot see. */
  trees: OrgTreeNode[];
  /** People with no manager and no reports, apart from the top person: the "No manager" group. */
  noManager: OrgChartUser[];
  byId: Map<string, OrgChartUser>;
  reportsById: Map<string, OrgChartUser[]>;
}

const nameOf = (u: OrgChartUser) => displayName(u) || u.email || "";

const byName = (a: OrgChartUser, b: OrgChartUser) => compareNames(nameOf(a), nameOf(b));

const size = (node: OrgTreeNode): number => node.children.reduce((n, c) => n + size(c), 1);

export function buildOrgForest(users: OrgChartUser[]): OrgForest {
  const byId = new Map(users.map((u) => [u.id, u]));
  const reportsById = new Map<string, OrgChartUser[]>();
  for (const u of users) reportsById.set(u.id, []);

  const rootUsers: OrgChartUser[] = [];
  for (const u of [...users].sort(byName)) {
    const managerId = u.managerId && byId.has(u.managerId) && u.managerId !== u.id ? u.managerId : null;
    if (managerId) reportsById.get(managerId)!.push(u);
    else rootUsers.push(u);
  }

  // A loop in the data (A reports to B reports to A) would recurse forever: a person is built once.
  const built = new Set<string>();
  const build = (u: OrgChartUser): OrgTreeNode => {
    built.add(u.id);
    const children = (reportsById.get(u.id) ?? []).filter((c) => !built.has(c.id)).map(build);
    return { id: u.id, user: u, children };
  };
  const roots = rootUsers.map(build);
  // Whoever a loop left unreached still has a card: the first of them stands as a root.
  for (const u of users) if (!built.has(u.id)) roots.push(build(u));

  const ranked = [...roots].sort((a, b) => size(b) - size(a));
  const top = ranked[0];
  const trees: OrgTreeNode[] = [];
  const noManager: OrgChartUser[] = [];
  for (const root of ranked) {
    if (root === top || root.children.length > 0 || root.user.managerHidden) trees.push(root);
    else noManager.push(root.user);
  }
  noManager.sort(byName);
  return { trees, noManager, byId, reportsById };
}

/** Everyone under `id`, at any depth — who cannot become their manager. */
export function descendantsOf(forest: OrgForest, id: string): Set<string> {
  const out = new Set<string>();
  const stack = [...(forest.reportsById.get(id) ?? [])];
  while (stack.length) {
    const next = stack.pop()!;
    if (out.has(next.id)) continue;
    out.add(next.id);
    stack.push(...(forest.reportsById.get(next.id) ?? []));
  }
  return out;
}

/** Whether a drop on "No manager" changes anything: someone with a manager, seen or not, can lose it. */
export function canLoseManager(user: OrgChartUser | undefined): boolean {
  return Boolean(user && (user.managerId || user.managerHidden));
}

/** Whether `targetId` may become `userId`'s manager: not themselves, nobody in their branch, not the one they have. */
export function canBeManagerOf(forest: OrgForest, userId: string, targetId: string): boolean {
  if (userId === targetId) return false;
  if (forest.byId.get(userId)?.managerId === targetId) return false;
  return !descendantsOf(forest, userId).has(targetId);
}
