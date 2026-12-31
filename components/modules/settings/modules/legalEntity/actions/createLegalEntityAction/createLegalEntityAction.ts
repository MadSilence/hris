"use server";

import { NewEntity } from "@/models/misc";
import { legalEntityService } from "@/api/modules/legalEntity/services/legalEntityService";
import type { CreateLegalEntityRequest } from "@/api/modules/legalEntity/dto";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function createLegalEntityAction(
  submission: CreateLegalEntityActionInput
): Promise<ActionResult<NewEntity>> {
  return runAction("createLegalEntityAction", () => legalEntityService.createLegalEntity(submission));
}

export type CreateLegalEntityActionInput = CreateLegalEntityRequest;
