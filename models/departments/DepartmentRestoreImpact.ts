import type { UnitRestoreConsequences } from "@/models/archive";

/** An archived sub-unit that may come back with the department being restored. */
export interface ArchivedDepartmentUnit {
  id: string;
  name: string;
  parentId: string | null;
  /** 1 = a direct child of the department being restored. */
  depth: number;
  archivedAt: string | null;
}

/** In tree order — parents before their children. */
export interface DepartmentRestoreImpact extends UnitRestoreConsequences {
  archivedUnits: ArchivedDepartmentUnit[];
}
