"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisPeopleImportService } from "@/api/modules/peopleImport/services";
import type {
  PeopleImportDTO,
  PeopleImportRowsEditRequest,
  PeopleImportUpdateRequest,
} from "@/api/modules/peopleImport/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

// The steps of people import. The upload is not here: its body can exceed the action limit, so it
// goes through `app/api/people-imports` (see PeopleImportRoutes).

export async function updatePeopleImportAction(input: {
  id: string;
  body: PeopleImportUpdateRequest;
}): Promise<ActionResult<PeopleImportDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPeopleImportService.update(input.id, input.body) };
  } catch (error) {
    return toActionError(error, "updatePeopleImportAction");
  }
}

export async function checkPeopleImportAction(id: string): Promise<ActionResult<PeopleImportDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPeopleImportService.check(id) };
  } catch (error) {
    return toActionError(error, "checkPeopleImportAction");
  }
}

export async function applyPeopleImportAction(input: {
  id: string;
  version: number;
}): Promise<ActionResult<PeopleImportDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPeopleImportService.apply(input.id, input.version) };
  } catch (error) {
    return toActionError(error, "applyPeopleImportAction");
  }
}

export async function invitePeopleImportAction(id: string): Promise<ActionResult<PeopleImportDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPeopleImportService.invite(id) };
  } catch (error) {
    return toActionError(error, "invitePeopleImportAction");
  }
}

export async function discardPeopleImportAction(id: string): Promise<ActionResult<PeopleImportDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPeopleImportService.discard(id) };
  } catch (error) {
    return toActionError(error, "discardPeopleImportAction");
  }
}

/** The preview editor: cells changed, rows removed, the file checked again. */
export async function editPeopleImportRowsAction(input: {
  id: string;
  body: PeopleImportRowsEditRequest;
}): Promise<ActionResult<PeopleImportDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisPeopleImportService.editRows(input.id, input.body) };
  } catch (error) {
    return toActionError(error, "editPeopleImportRowsAction");
  }
}
