import type { UnitRestoreConsequences } from "@/models/archive";

/** One archived sub-unit of the department about to be restored, as `GET /departments/{id}/restore-impact` lists it. */
export interface ArchivedDepartmentUnitDTO {
  id: string;
  name: string;
  parentId: string | null;
  /** 1 = a direct child of the department being restored. */
  depth: number;
  archivedAt: string | null;
}

/** In tree order — parents before their children. */
export interface DepartmentRestoreImpactDTO extends UnitRestoreConsequences {
  archivedUnits: ArchivedDepartmentUnitDTO[];
}
