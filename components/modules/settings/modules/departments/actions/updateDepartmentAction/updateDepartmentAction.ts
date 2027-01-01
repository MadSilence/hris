"use server";

import { hrisDepartmentsService } from "@/api/modules/departments/services";
import type { UpdateDepartmentRequest } from "@/api/modules/departments/dto";
import type { UpdateResponse } from "@/api/models/misc";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function updateDepartmentAction(
  id: string,
  submission: UpdateDepartmentActionInput,
): Promise<ActionResult<UpdateResponse>> {
  return runAction("updateDepartmentAction", () => hrisDepartmentsService.update(id, submission));
}

export type UpdateDepartmentActionInput = UpdateDepartmentRequest;
