"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisDepartmentsService } from "@/api/modules/departments/services";
import { toActionError } from "@/lib/errors/withActionError";

export const deleteDepartmentAction = async (
  id: string,
): Promise<DeleteDepartmentActionOutput> => {
  try {
    await hrisDepartmentsService.delete(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deleteDepartmentAction");
  }
};

export type DeleteDepartmentActionOutput = {
  status: ActionStatus;
  errorMessage?: string;
};
