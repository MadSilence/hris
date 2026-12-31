"use server";

import { hrisPeopleImportService } from "@/api/modules/peopleImport/services";
import type {
  PeopleImportDTO,
  PeopleImportRowsEditRequest,
  PeopleImportUpdateRequest,
} from "@/api/modules/peopleImport/dto";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

// The steps of an import. The upload is not here: its body can exceed the action limit.

type Step<T> = { batchId: string; id: string; body: T };

export async function updatePeopleImportAction(input: Step<PeopleImportUpdateRequest>): Promise<ActionResult<PeopleImportDTO[]>> {
  return runAction("updatePeopleImportAction", () => hrisPeopleImportService.update(input.batchId, input.id, input.body));
}

export async function editPeopleImportRowsAction(input: Step<PeopleImportRowsEditRequest>): Promise<ActionResult<PeopleImportDTO[]>> {
  return runAction("editPeopleImportRowsAction", () => hrisPeopleImportService.editRows(input.batchId, input.id, input.body));
}

export async function checkPeopleImportsAction(batchId: string): Promise<ActionResult<PeopleImportDTO[]>> {
  return runAction("checkPeopleImportsAction", () => hrisPeopleImportService.checkBatch(batchId));
}

export async function applyPeopleImportsAction(input: {
  batchId: string;
  versions: Record<string, number>;
}): Promise<ActionResult<PeopleImportDTO[]>> {
  return runAction("applyPeopleImportsAction", () => hrisPeopleImportService.applyBatch(input.batchId, input.versions));
}

export async function invitePeopleImportAction(input: { batchId: string; id: string }): Promise<ActionResult<PeopleImportDTO[]>> {
  return runAction("invitePeopleImportAction", () => hrisPeopleImportService.invite(input.batchId, input.id));
}

export async function discardPeopleImportsAction(batchId: string): Promise<ActionResult<void>> {
  return runAction("discardPeopleImportsAction", () => hrisPeopleImportService.discardBatch(batchId));
}
