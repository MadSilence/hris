"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { hrisApiReportsService } from "@/api/modules/reports/services";
import type { CreateResponse } from "@/api/models/misc";
import type {
  ReportCreateRequest,
  ReportDTO,
  ReportOverviewChoiceRequest,
  ReportOverviewDTO,
  ReportPublishedDTO,
  ReportPublishRequest,
  ReportShareDTO,
  ReportShareRequest,
  ReportUpdateRequest,
  ReportUpdateShareRequest,
} from "@/api/modules/reports/dto";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function createReportAction(input: ReportCreateRequest): Promise<ActionResult<CreateResponse>> {
  return runAction("createReportAction", () => hrisApiReportsService.create(input));
}

/** Partial: only what is sent changes. Name and description are the owner's; an editor may change the definition. */
export async function updateReportAction(input: { id: string; body: ReportUpdateRequest }): Promise<ActionResult<ReportDTO>> {
  return runAction("updateReportAction", () => hrisApiReportsService.update(input.id, input.body));
}

export async function deleteReportAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteReportAction", () => hrisApiReportsService.delete(id));
}

/** "Duplicate" on one's own report, "Save a copy" on a shared one — either way the copy is the caller's. */
export async function duplicateReportAction(id: string): Promise<ActionResult<ReportDTO>> {
  return runAction("duplicateReportAction", () => hrisApiReportsService.duplicate(id));
}

/** Answers with every share of the report after the change. */
export async function shareReportAction(input: { id: string; body: ReportShareRequest }): Promise<ActionResult<ReportShareDTO[]>> {
  return runAction("shareReportAction", () => hrisApiReportsService.share(input.id, input.body));
}

export async function updateReportShareAction(input: {
  id: string;
  shareId: string;
  body: ReportUpdateShareRequest;
}): Promise<ActionResult<ReportShareDTO>> {
  return runAction("updateReportShareAction", () => hrisApiReportsService.updateShare(input.id, input.shareId, input.body));
}

export async function publishReportAction(input: { id: string; body: ReportPublishRequest }): Promise<ActionResult<ReportPublishedDTO>> {
  return runAction("publishReportAction", () => hrisApiReportsService.publish(input.id, input.body));
}

export async function revokeReportPublicationAction(publicationId: string): Promise<ActionResult<void>> {
  return runAction("revokeReportPublicationAction", () => hrisApiReportsService.revokePublication(publicationId));
}

/** A ready report saved as the caller's own report — the way it is shared or published, having no id of its own. */
export async function copyReadyReportAction(key: string): Promise<ActionResult<ReportDTO>> {
  return runAction("copyReadyReportAction", () => hrisApiReportsService.copyTemplate(key));
}

/** The four numbers on Overview, in order; an empty list goes back to the default. Answers with them counted. */
export async function chooseOverviewNumbersAction(input: ReportOverviewChoiceRequest): Promise<ActionResult<ReportOverviewDTO>> {
  return runAction("chooseOverviewNumbersAction", () => hrisApiReportsService.chooseOverview(input));
}
