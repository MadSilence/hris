import { hrisDepartmentsService } from "@/api/modules/departments/services";
import type { FilterDTO } from "@/models/user/fields";

const DEPARTMENT = "sys:department";
const POSITIVE = new Set(["eq", "in", "has_any"]);
const NEGATIVE = new Set(["neq", "not_in", "not_has_any"]);

type Unit = { id: string; parentId: string | null };

const named = (f: FilterDTO): string[] => [...(f.values ?? []), ...(f.value ? [f.value] : [])];

/** The units and every unit under them; a parent loop in the data ends the walk. */
export const branchOf = (ids: string[], units: Unit[]): string[] => {
  const children = new Map<string, string[]>();
  for (const u of units) if (u.parentId) children.set(u.parentId, [...(children.get(u.parentId) ?? []), u.id]);
  const seen = new Set<string>();
  const queue = [...ids];
  while (queue.length) {
    const id = queue.shift() as string;
    if (seen.has(id)) continue;
    seen.add(id);
    queue.push(...(children.get(id) ?? []));
  }
  return [...seen];
};

/**
 * A department named in noddo AI's filters is its branch, as the org chart and the reports count it. A positive
 * condition becomes the backend's `in_subtree`; a negation has no subtree operator, so the branch is spelled out.
 */
export const withDepartmentBranches = async (
  filters: FilterDTO[],
  departments: () => Promise<Unit[]> = () => hrisDepartmentsService.list(),
): Promise<FilterDTO[]> => {
  const touches = (op: string) => filters.some((f) => f.field === DEPARTMENT && f.op === op);
  const units = [...NEGATIVE].some(touches) ? await departments() : [];
  return filters.map((f) => {
    if (f.field !== DEPARTMENT) return f;
    if (POSITIVE.has(f.op)) return { ...f, op: "in_subtree", value: null, values: named(f) };
    if (NEGATIVE.has(f.op)) return { ...f, op: "not_in", value: null, values: branchOf(named(f), units) };
    return f;
  });
};
