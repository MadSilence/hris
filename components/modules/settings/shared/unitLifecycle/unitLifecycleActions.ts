"use server";

import { hrisPlacementService } from "@/api/modules/placement/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { CompanyUnitKind, PlacementKind, RestoreUnitInput } from "@/models/placement";

export async function archiveUnitAction(kind: PlacementKind, id: string): Promise<ActionResult<void>> {
  return runAction("archiveUnitAction", () => hrisPlacementService.archive(kind, id));
}

export async function restoreUnitAction(kind: CompanyUnitKind, input: RestoreUnitInput): Promise<ActionResult<void>> {
  return runAction("restoreUnitAction", () => hrisPlacementService.restore(kind, input));
}

export async function deleteUnitAction(kind: PlacementKind, id: string): Promise<ActionResult<void>> {
  return runAction("deleteUnitAction", () => hrisPlacementService.remove(kind, id));
}
