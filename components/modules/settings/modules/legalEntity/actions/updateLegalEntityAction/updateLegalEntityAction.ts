"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { UpdatedEntity } from "@/models/misc";
import { legalEntityService } from "@/api/modules/legalEntity/services/legalEntityService";
import type { UpdateLegalEntityRequest } from "@/api/modules/legalEntity/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export const updateLegalEntityAction = async (
  submission: UpdateLegalEntityActionInput
): Promise<UpdateLegalEntityActionOutput> => {
  try {
    const updated = await legalEntityService.updateLegalEntity(submission);

    return {
      status: ActionStatus.SUCCESS,
      data: updated,
    };
  } catch (error) {
    return toActionError(error, "updateLegalEntityAction");
  }
};

export type UpdateLegalEntityActionInput = UpdateLegalEntityRequest;

export type UpdateLegalEntityActionOutput = ActionResult<UpdatedEntity>;
