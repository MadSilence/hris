import type { UnitPlacement } from "@/models/archive";

/** Absent or empty `restoreUnitIds` restores the department alone. */
export type ActivateDepartmentRequest = { restoreUnitIds?: string[] } & Partial<UnitPlacement>;
