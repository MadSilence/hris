"use server";

import { UpdatedEntity } from "@/models/misc";
import { legalEntityService } from "@/api/modules/legalEntity/services/legalEntityService";
import type { UpdateLegalEntityRequest } from "@/api/modules/legalEntity/dto";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function updateLegalEntityAction(
  submission: UpdateLegalEntityActionInput
): Promise<ActionResult<UpdatedEntity>> {
  return runAction("updateLegalEntityAction", () => legalEntityService.updateLegalEntity(submission));
}

export type UpdateLegalEntityActionInput = UpdateLegalEntityRequest;
