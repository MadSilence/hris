"use server";

import { hrisDepartmentsService } from "@/api/modules/departments/services";
import type { CreateDepartmentRequest } from "@/api/modules/departments/dto";
import type { CreateResponse } from "@/api/models/misc";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function createDepartmentAction(
  submission: CreateDepartmentActionInput,
): Promise<ActionResult<CreateResponse>> {
  return runAction("createDepartmentAction", () => hrisDepartmentsService.create(submission));
}

export type CreateDepartmentActionInput = CreateDepartmentRequest;
