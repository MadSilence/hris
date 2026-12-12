/**
 * The shape both condition builders draw: one outlined group of conditions joined by one And / Or, which may hold
 * dashed groups of their own, each with its own And / Or — and no group inside those. The row is the builder's own
 * (a people filter, an event comparison). Pure: no React.
 */
export type Joiner = "AND" | "OR";

export type ConditionSubgroup<R> = { id: number; joiner: Joiner; rows: R[] };

export type ConditionItem<R> = { kind: "row"; row: R } | { kind: "group"; group: ConditionSubgroup<R> };

export type ConditionTree<R> = { joiner: Joiner; items: ConditionItem<R>[] };

let seq = 1;
export const nextGroupId = (): number => seq++;

export const emptyTree = <R>(): ConditionTree<R> => ({ joiner: "AND", items: [] });

export const treeOfRows = <R>(rows: R[], joiner: Joiner = "AND"): ConditionTree<R> => ({
  joiner,
  items: rows.map((row) => ({ kind: "row", row })),
});

/** Every row, those in groups too, in order. */
export const treeRows = <R>(tree: ConditionTree<R>): R[] =>
  tree.items.flatMap((i) => (i.kind === "row" ? [i.row] : i.group.rows));

/**
 * The tree reduced to what it says, for writing: unfinished rows and the groups they leave empty are dropped, and a
 * group of one row is that row.
 */
export const settledTree = <R>(tree: ConditionTree<R>, complete: (row: R) => boolean): ConditionTree<R> => ({
  joiner: tree.joiner,
  items: tree.items.flatMap((i): ConditionItem<R>[] => {
    if (i.kind === "row") return complete(i.row) ? [i] : [];
    const rows = i.group.rows.filter(complete);
    if (rows.length === 0) return [];
    if (rows.length === 1) return [{ kind: "row", row: rows[0] }];
    return [{ kind: "group", group: { ...i.group, rows } }];
  }),
});

/** Whether the tree is a plain list joined by "and" — what every reader has always understood. */
export const isPlainAnd = <R>(tree: ConditionTree<R>): boolean =>
  tree.items.every((i) => i.kind === "row") && (tree.joiner === "AND" || tree.items.length < 2);

/** Applies `change` to the rows of the top group or of one subgroup, and drops a subgroup left with no row. */
export const editRows = <R>(
  tree: ConditionTree<R>,
  groupId: number | null,
  change: (rows: R[]) => R[],
): ConditionTree<R> => {
  if (groupId === null) {
    const rows = tree.items.filter((i): i is { kind: "row"; row: R } => i.kind === "row").map((i) => i.row);
    const next = change(rows);
    // Keep the rows where they stood among the groups; new rows go after the last row.
    const out: ConditionItem<R>[] = [];
    let at = 0;
    for (const i of tree.items) {
      if (i.kind === "group") {
        out.push(i);
      } else if (at < next.length) {
        out.push({ kind: "row", row: next[at++] });
      }
    }
    while (at < next.length) out.push({ kind: "row", row: next[at++] });
    return { ...tree, items: out };
  }
  return {
    ...tree,
    items: tree.items.flatMap((i): ConditionItem<R>[] => {
      if (i.kind !== "group" || i.group.id !== groupId) return [i];
      const rows = change(i.group.rows);
      return rows.length === 0 ? [] : [{ kind: "group", group: { ...i.group, rows } }];
    }),
  };
};

export const setJoiner = <R>(tree: ConditionTree<R>, groupId: number | null, joiner: Joiner): ConditionTree<R> =>
  groupId === null
    ? { ...tree, joiner }
    : {
        ...tree,
        items: tree.items.map((i) =>
          i.kind === "group" && i.group.id === groupId ? { kind: "group", group: { ...i.group, joiner } } : i,
        ),
      };

/**
 * A new dashed group with one blank row. It joins the opposite way to the top group: a group joined the same way
 * would say nothing a plain row does not.
 */
export const addSubgroup = <R>(tree: ConditionTree<R>, blank: R): { tree: ConditionTree<R>; groupId: number } => {
  const id = nextGroupId();
  const joiner: Joiner = tree.joiner === "AND" ? "OR" : "AND";
  return { tree: { ...tree, items: [...tree.items, { kind: "group", group: { id, joiner, rows: [blank] } }] }, groupId: id };
};
