import type { DepartmentTreeNode } from "@/models/departments";

export type TreeRow = {
  node: DepartmentTreeNode;
  depth: number;
  /** How many departments sit directly inside. */
  inside: number;
  open: boolean;
};

/** Every department, parents before what is inside them. */
export const flatten = (nodes: DepartmentTreeNode[]): DepartmentTreeNode[] =>
  nodes.flatMap((node) => [node, ...flatten(node.children)]);

/** The tree without its archived departments, and without `leftOut` and everything inside it. */
export const liveTree = (nodes: DepartmentTreeNode[], leftOut?: string): DepartmentTreeNode[] =>
  nodes
    .filter((node) => node.status !== "ARCHIVED" && node.id !== leftOut)
    .map((node) => ({ ...node, children: liveTree(node.children, leftOut) }));

/** Each of these as if already back from the archive, with every department above it. */
export const withBack = (nodes: DepartmentTreeNode[], back: { has: (id: string) => boolean }): DepartmentTreeNode[] =>
  nodes.map((node) => {
    const children = withBack(node.children, back);
    const returns = flatten([node]).some((one) => back.has(one.id));
    return { ...node, children, status: returns ? "ACTIVE" : node.status };
  });

/** From the top department down to this one; empty when it is not in the tree. */
export const wayTo = (nodes: DepartmentTreeNode[], id: string): DepartmentTreeNode[] => {
  for (const node of nodes) {
    if (node.id === id) return [node];
    const rest = wayTo(node.children, id);
    if (rest.length > 0) return [node, ...rest];
  }
  return [];
};

const holds = (name: string, words: string) => name.toLowerCase().includes(words);

/**
 * The rows on screen. A search ignores what is folded: it keeps the departments that match and the way down to them,
 * and nothing else.
 */
export const treeRows = (
  nodes: DepartmentTreeNode[],
  open: ReadonlySet<string>,
  query = "",
  depth = 0,
): TreeRow[] => {
  const words = query.trim().toLowerCase();
  return nodes.flatMap((node) => {
    const below = words || open.has(node.id) ? treeRows(node.children, open, query, depth + 1) : [];
    if (words && below.length === 0 && !holds(node.name, words)) return [];
    return [{ node, depth, inside: node.children.length, open: below.length > 0 }, ...below];
  });
};

/** Whether `id` may be put inside `parentId`: not into itself, its own branch, or where it already is. */
export const canGoInside = (nodes: DepartmentTreeNode[], id: string, parentId: string): boolean => {
  const way = wayTo(nodes, parentId);
  return way.length > 0 && !way.some((one) => one.id === id) && wayTo(nodes, id).at(-2)?.id !== parentId;
};
