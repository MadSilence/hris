/**
 * A dated change an archive cancels. `START` and `END` are a dated assignment and its dated end; `EMPLOYMENT` is a
 * planned employment that moves the person here, of which only the move is canceled.
 */
export interface PlannedMove {
  userId: string;
  personName: string;
  date: string;
  kind: "START" | "END" | "EMPLOYMENT";
}

/** What an archive takes besides the object itself. */
export interface ArchiveEffects {
  /** Live flows it pauses, by name. */
  automations: string[];
  planned: PlannedMove[];
}

export interface ArchiveConsequences extends ArchiveEffects {
  name: string;
}

export interface UnitArchiveConsequences extends ArchiveConsequences {
  /** The unit and everything below it; null when nothing is. */
  branch: ArchiveEffects | null;
}

/** A paused flow that acts on what is being restored: it stays paused, and this is what turning it on would do. */
export interface PausedRule {
  id: string;
  name: string;
  /** How many people its conditions hold today; null when it waits for an event instead. */
  wouldGive: number | null;
  firstPeople: string[];
  /** Why it cannot be turned on yet; null when it can. */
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
