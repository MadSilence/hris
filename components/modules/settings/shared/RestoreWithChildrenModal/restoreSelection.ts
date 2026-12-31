/** An archived unit under the one being restored. */
export type RestoreChild = {
  id: string;
  name: string;
  /** The sub-unit above it; null, or an id outside the list, when it sits right under the restored record. */
  parentId: string | null;
  /** 1 = directly under the restored record. */
  depth: number;
  archivedAt: string | null;
};

const byId = (items: RestoreChild[]) => new Map(items.map((item) => [item.id, item]));

/** The archived ancestors of `id` inside the list, nearest first. */
const ancestorsOf = (index: Map<string, RestoreChild>, id: string): string[] => {
  const result: string[] = [];
  const seen = new Set<string>([id]);
  let parentId = index.get(id)?.parentId ?? null;
  while (parentId && index.has(parentId) && !seen.has(parentId)) {
    result.push(parentId);
    seen.add(parentId);
    parentId = index.get(parentId)?.parentId ?? null;
  }
  return result;
};

/**
 * The tree rule. Ticking something ticks every archived ancestor up to the restored record, and
 * unticking something unticks everything below it — so no choice made here can leave a sub-unit
 * restored under a parent that stays archived.
 */
export const toggleSelection = (
  items: RestoreChild[],
  selected: ReadonlySet<string>,
  id: string,
  checked: boolean,
): Set<string> => {
  const index = byId(items);
  const next = new Set(selected);

  if (checked) {
    next.add(id);
    ancestorsOf(index, id).forEach((ancestor) => next.add(ancestor));
    return next;
  }

  next.delete(id);
  items
    .filter((item) => ancestorsOf(index, item.id).includes(id))
    .forEach((item) => next.delete(item.id));
  return next;
};
