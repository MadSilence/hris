import type { FilterDTO } from "@/models/user/fields";
import type { Segment, SegmentCondition } from "@/models/segment/Segment";
import { isListOperator, isNegativeOperator, isValuelessOperator, type AudienceOperator } from "@/components/audience/fieldCatalog";
import {
  isPlainAnd,
  nextGroupId,
  settledTree,
  treeOfRows,
  treeRows,
  type ConditionItem,
  type ConditionTree,
  type Joiner,
} from "./conditionTree";

/**
 * One condition of the builder while it is being written, and the mapping between the builder's tree and the
 * `Segment`. A plain "and" list is written as the flat `filters` every reader has always understood; only "or" or a
 * nested group is written as `group`, with `filters` empty. A row becomes a filter only once it is complete. Pure: no
 * React.
 */
export type ConditionRow = {
  id: number;
  key: string;
  op: AudienceOperator | null;
  value: string;
  valueTo: string;
  values: string[];
  includeEmpty: boolean;
};

export const isMultiOp = (op: AudienceOperator | null): boolean => isListOperator(op);
export const isRangeOp = (op: AudienceOperator | null): boolean => op === "between";

let seq = 1;
export const nextRowId = (): number => seq++;

export const blankRow = (): ConditionRow => ({
  id: nextRowId(),
  key: "",
  op: null,
  value: "",
  valueTo: "",
  values: [],
  includeEmpty: false,
});

export const rowComplete = (r: ConditionRow): boolean => {
  if (!r.key || !r.op) return false;
  if (isValuelessOperator(r.op)) return true;
  if (isMultiOp(r.op)) return r.values.length > 0;
  if (isRangeOp(r.op)) return r.value.trim().length > 0 && r.valueTo.trim().length > 0;
  return r.value.trim().length > 0;
};

export const rowToFilter = (r: ConditionRow): FilterDTO => {
  const op = r.op as AudienceOperator;
  // Only an exclusion carries `includeEmpty`, so a positive filter's payload stays as it always was.
  const base: FilterDTO = isNegativeOperator(op) ? { field: r.key, op, includeEmpty: r.includeEmpty } : { field: r.key, op };
  if (isValuelessOperator(op)) return base;
  if (isMultiOp(op)) return { ...base, values: r.values };
  if (isRangeOp(op)) return { ...base, value: r.value, valueTo: r.valueTo };
  return { ...base, value: r.value };
};

export const filterToRow = (f: FilterDTO): ConditionRow => ({
  id: nextRowId(),
  key: f.field,
  op: f.op,
  value: f.value ?? "",
  valueTo: f.valueTo ?? "",
  values: f.values ?? [],
  includeEmpty: f.includeEmpty === true,
});

const joinerOf = (kind: SegmentCondition["kind"]): Joiner => (kind === "ANY" ? "OR" : "AND");
const kindOf = (joiner: Joiner): "ALL" | "ANY" => (joiner === "OR" ? "ANY" : "ALL");

const leaves = (c: SegmentCondition): FilterDTO[] =>
  c.kind === "MATCH" ? (c.filter ? [c.filter] : []) : (c.children ?? []).flatMap(leaves);

/**
 * The builder's tree for a stored segment, and whether it says exactly what the segment says. Not exact only for a
 * segment the builder could not have written — a group inside a group, or `filters` beside an "or" whose branches are
 * groups — whose deepest groups are read as their conditions.
 */
export const treeFromSegment = (segment: Segment | null): { tree: ConditionTree<ConditionRow>; exact: boolean } => {
  const flat = (segment?.filters ?? []).map(filterToRow);
  const group = segment?.group;
  if (!group) return { tree: treeOfRows(flat), exact: true };
  let exact = true;
  const subgroup = (c: SegmentCondition): ConditionItem<ConditionRow> => {
    if (c.kind === "MATCH") return { kind: "row", row: filterToRow(c.filter ?? { field: "", op: "eq" }) };
    if ((c.children ?? []).some((ch) => ch.kind !== "MATCH")) exact = false;
    return { kind: "group", group: { id: nextGroupId(), joiner: joinerOf(c.kind), rows: leaves(c).map(filterToRow) } };
  };
  const top: SegmentCondition = group.kind === "MATCH" ? { kind: "ALL", children: [group] } : group;
  if (flat.length === 0 || top.kind === "ALL") {
    const joiner = flat.length === 0 ? joinerOf(top.kind) : "AND";
    const items = [...flat.map((row): ConditionItem<ConditionRow> => ({ kind: "row", row })), ...(top.children ?? []).map(subgroup)];
    return { tree: { joiner, items }, exact };
  }
  const branchesAreRows = (top.children ?? []).every((c) => c.kind === "MATCH");
  const items: ConditionItem<ConditionRow>[] = [
    ...flat.map((row): ConditionItem<ConditionRow> => ({ kind: "row", row })),
    { kind: "group", group: { id: nextGroupId(), joiner: "OR", rows: leaves(top).map(filterToRow) } },
  ];
  return { tree: { joiner: "AND", items }, exact: branchesAreRows };
};

/**
 * The segment the tree says, keeping what the builder does not edit (excluded people, inactive, drafts). Null when
 * nothing is left — "no condition" — unless the base still excludes somebody.
 */
export const segmentFromTree = (tree: ConditionTree<ConditionRow>, base: Segment | null): Segment | null => {
  const settled = settledTree(tree, rowComplete);
  const excluded = base?.excludeUserIds ?? [];
  if (settled.items.length === 0 && excluded.length === 0) return null;
  const { group: _group, ...rest } = base ?? { filters: [], excludeUserIds: [] };
  if (isPlainAnd(settled)) {
    return { ...rest, filters: treeRows(settled).map(rowToFilter), excludeUserIds: excluded };
  }
  const children = settled.items.map(
    (i): SegmentCondition =>
      i.kind === "row"
        ? { kind: "MATCH", filter: rowToFilter(i.row) }
        : { kind: kindOf(i.group.joiner), children: i.group.rows.map((r) => ({ kind: "MATCH", filter: rowToFilter(r) })) },
  );
  return { ...rest, filters: [], excludeUserIds: excluded, group: { kind: kindOf(settled.joiner), children } };
};

/** Every condition as one "and" list — the reading of a segment for a caller that shows no groups. */
export const rowsFromSegment = (segment: Segment | null): ConditionRow[] => treeRows(treeFromSegment(segment).tree);

/** {@link segmentFromTree} for a plain list of rows joined by "and". */
export const segmentFromRows = (rows: ConditionRow[], base: Segment | null): Segment | null =>
  segmentFromTree(treeOfRows(rows), base);

/** The same conditions in the same order — what tells an outside change from the echo of our own. */
export const sameFilters = (a: Segment | null, b: Segment | null): boolean =>
  JSON.stringify([a?.filters ?? [], a?.group ?? null]) === JSON.stringify([b?.filters ?? [], b?.group ?? null]);
