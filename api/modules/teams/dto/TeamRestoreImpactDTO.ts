import type { UnitRestoreConsequences } from "@/models/archive";

/** One archived sub-unit of the team about to be restored, as `GET /teams/{id}/restore-impact` lists it. */
export interface ArchivedTeamUnitDTO {
  id: string;
  name: string;
  parentId: string | null;
  /** 1 = a direct child of the team being restored. */
  depth: number;
  archivedAt: string | null;
}

/** In tree order — parents before their children. */
export interface TeamRestoreImpactDTO extends UnitRestoreConsequences {
  archivedUnits: ArchivedTeamUnitDTO[];
}
