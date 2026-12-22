import type { ArchivableUnit } from "@/components/modules/archive";

/** Which tree a dialog acts on: it picks the words, the paths and the mutation. */
export type UnitKind = ArchivableUnit;

/** What the dialogs read of a department or a team. */
export interface UnitNode {
  id: string;
  name: string;
  parentId?: string | null;
  status: string;
  memberCount: number;
  children?: UnitNode[] | null;
}

/** The unit's own id and every id below it. */
export const branchIds = (unit: UnitNode): Set<string> =>
  new Set([unit.id, ...(unit.children ?? []).flatMap((child) => [...branchIds(child)])]);
