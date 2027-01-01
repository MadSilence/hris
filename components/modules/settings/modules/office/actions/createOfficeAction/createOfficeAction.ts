"use server";

import { NewEntity } from "@/models/misc";
import { officeService } from "@/api/modules/office/services/officeService";
import type { CreateOfficeRequest } from "@/api/modules/office/dto";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function createOfficeAction(
  submission: CreateOfficeActionInput
): Promise<ActionResult<NewEntity>> {
  return runAction("createOfficeAction", () => officeService.createOffice(submission));
}

export type CreateOfficeActionInput = CreateOfficeRequest;
