import type { UnitPlacement } from "@/models/archive";

/** Absent or empty `restoreUnitIds` restores the team alone. */
export type ActivateTeamRequest = { restoreUnitIds?: string[] } & Partial<UnitPlacement>;
