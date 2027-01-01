"use server";

import { hrisApiBulkEditService } from "@/api/modules/bulkEdit/services/hrisApiBulkEditService";
import type { BulkEditRequest, BulkEditResult } from "@/models/bulkEdit";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function bulkEditAction(req: BulkEditRequest): Promise<ActionResult<BulkEditResult>> {
  return runAction("bulkEditAction", () => hrisApiBulkEditService.apply(req));
}
