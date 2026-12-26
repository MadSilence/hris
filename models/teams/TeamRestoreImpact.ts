import type { UnitRestoreConsequences } from "@/models/archive";

/** An archived sub-unit that may come back with the team being restored. */
export interface ArchivedTeamUnit {
  id: string;
  name: string;
  parentId: string | null;
  /** 1 = a direct child of the team being restored. */
  depth: number;
  archivedAt: string | null;
}

/** In tree order — parents before their children. */
export interface TeamRestoreImpact extends UnitRestoreConsequences {
  archivedUnits: ArchivedTeamUnit[];
}
