"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { NewEntity } from "@/models/misc";
import { officeService } from "@/api/modules/office/services/officeService";
import type { CreateOfficeRequest } from "@/api/modules/office/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export const createOfficeAction = async (
  submission: CreateOfficeActionInput
): Promise<CreateOfficeActionOutput> => {
  try {
    const created = await officeService.createOffice(submission);

    return {
      status: ActionStatus.SUCCESS,
      data: created,
    };
  } catch (error) {
    return toActionError(error, "createOfficeAction");
  }
};

export type CreateOfficeActionInput = CreateOfficeRequest;

/** The full envelope, so callers also see the `fieldErrors` that `toActionError` returns. */
export type CreateOfficeActionOutput = ActionResult<NewEntity>;
