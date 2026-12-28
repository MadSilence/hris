/** When something was archived and by whom; the name is absent when the person was erased. */
export interface ArchivedStamp {
  archivedAt?: string | null;
  archivedByName?: string | null;
}

/**
 * A dated change an archive cancels. `START` is a dated assignment; `EMPLOYMENT` is a planned employment that moves the
 * person here, of which only the move is canceled.
 */
export interface PlannedMove {
  userId: string;
  personName: string;
  date: string;
  kind: "START" | "EMPLOYMENT";
}

/** What an archive takes besides the object itself. */
export interface ArchiveConsequences {
  name: string;
  planned: PlannedMove[];
}

/** A paused flow that acts on what is being restored: it stays paused, and this is what turning it on would do. */
export interface PausedRule {
  id: string;
  name: string;
  /** How many people its conditions hold today; null when it waits for an event instead. */
  wouldGive: number | null;
  firstPeople: string[];
  /** The code of why it cannot be turned on yet; null when it can. */
  broken: string | null;
}

export interface RestoreConsequences {
  pausedRules: PausedRule[];
}

/** Where a unit goes when everything above it is archived: back under its restored parents, or somewhere else. */
export type UnitPlacement =
  | { placement: "RESTORE_PARENTS" }
  /** `parentId` null is the top level. */
  | { placement: "MOVE"; parentId: string | null };

export interface ArchivedParent {
  id: string;
  name: string;
}

export interface UnitRestoreConsequences extends RestoreConsequences {
  /** Outermost first; empty when the parent is active or there is none. */
  archivedParents: ArchivedParent[];
}

/** An archived department or team that may come back with the one above it. */
export interface ArchivedUnit {
  id: string;
  name: string;
  parentId: string | null;
  /** 1 = directly under the one being restored. */
  depth: number;
  archivedAt: string | null;
}

export interface UnitRestoreImpact extends UnitRestoreConsequences {
  /** Parents before their children. */
  archivedUnits: ArchivedUnit[];
}
