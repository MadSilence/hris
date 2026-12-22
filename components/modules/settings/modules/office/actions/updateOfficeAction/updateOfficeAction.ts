"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { UpdatedEntity } from "@/models/misc";
import { officeService } from "@/api/modules/office/services/officeService";
import type { UpdateOfficeRequest } from "@/api/modules/office/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export const updateOfficeAction = async (
  submission: UpdateOfficeActionInput
): Promise<UpdateOfficeActionOutput> => {
  try {
    const updated = await officeService.updateOffice(submission);

    return {
      status: ActionStatus.SUCCESS,
      data: updated,
    };
  } catch (error) {
    return toActionError(error, "updateOfficeAction");
  }
};

export type UpdateOfficeActionInput = UpdateOfficeRequest;

export type UpdateOfficeActionOutput = ActionResult<UpdatedEntity>;
