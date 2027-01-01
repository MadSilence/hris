"use server";

import { hrisDepartmentsService } from "@/api/modules/departments/services";
import type { MoveDepartmentRequest } from "@/api/modules/departments/dto";
import type { UpdateResponse } from "@/api/models/misc";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function moveDepartmentAction(
  id: string,
  submission: MoveDepartmentRequest,
): Promise<ActionResult<UpdateResponse>> {
  return runAction("moveDepartmentAction", () => hrisDepartmentsService.move(id, submission));
}
