"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisDepartmentsService } from "@/api/modules/departments/services";
import { toActionError } from "@/lib/errors/withActionError";

export const archiveDepartmentAction = async (
  id: string,
): Promise<ArchiveDepartmentActionOutput> => {
  try {
    await hrisDepartmentsService.archive(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "archiveDepartmentAction");
  }
};

export type ArchiveDepartmentActionOutput = {
  status: ActionStatus;
  errorMessage?: string;
};
