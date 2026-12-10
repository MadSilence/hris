"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiReportsService } from "@/api/modules/reports/services";
import type { ReportPublicationEndRequest } from "@/api/modules/reports/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function changeReportPublicationEndAction(input: {
  publicationId: string;
  body: ReportPublicationEndRequest;
}): Promise<ActionResult<void>> {
  try {
    return {
      status: ActionStatus.SUCCESS,
      data: await hrisApiReportsService.changePublicationEnd(input.publicationId, input.body),
    };
  } catch (error) {
    return toActionError(error, "changeReportPublicationEndAction");
  }
}

/** Undo of Turn off link: the same link works again. */
export async function restoreReportPublicationAction(publicationId: string): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiReportsService.restorePublication(publicationId) };
  } catch (error) {
    return toActionError(error, "restoreReportPublicationAction");
  }
}
