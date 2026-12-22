"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { officeService } from "@/api/modules/office/services/officeService";
import { toActionError } from "@/lib/errors/withActionError";

export type ArchiveOfficeActionInput = {
  id: string;
};

export type ArchiveOfficeActionOutput = {
  status: ActionStatus;
  errorMessage?: string;
};

export const archiveOfficeAction = async (
  { id }: ArchiveOfficeActionInput
): Promise<ArchiveOfficeActionOutput> => {
  try {
    await officeService.archiveOffice(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "archiveOfficeAction");
  }
};

export const restoreOfficeAction = async (
  { id }: { id: string }
): Promise<ArchiveOfficeActionOutput> => {
  try {
    await officeService.restoreOffice(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "restoreOfficeAction");
  }
};
