"use server";

import { UpdatedEntity } from "@/models/misc";
import { officeService } from "@/api/modules/office/services/officeService";
import type { UpdateOfficeRequest } from "@/api/modules/office/dto";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function updateOfficeAction(
  submission: UpdateOfficeActionInput
): Promise<ActionResult<UpdatedEntity>> {
  return runAction("updateOfficeAction", () => officeService.updateOffice(submission));
}

export type UpdateOfficeActionInput = UpdateOfficeRequest;
