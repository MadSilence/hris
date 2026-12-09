"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { NewEntity } from "@/models/misc";
import { legalEntityService } from "@/api/modules/legalEntity/services/legalEntityService";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export const createLegalEntityAction = async (
  submission: CreateLegalEntityActionInput
): Promise<CreateLegalEntityActionOutput> => {
  try {
    const created = await legalEntityService.createLegalEntity(submission);

    return {
      status: ActionStatus.SUCCESS,
      data: created,
    };
  } catch (error) {
    return toActionError(error, "createLegalEntityAction");
  }
};

export type CreateLegalEntityActionInput = {
  name: string;
  description: string;
  registrationNumber: string;
  taxId: string;
  country: string;
  city: string;
  street: string;
  building: string;
  postCode: string;
};

/** The full envelope, so callers also see the `fieldErrors` that `toActionError` returns. */
export type CreateLegalEntityActionOutput = ActionResult<NewEntity>;
