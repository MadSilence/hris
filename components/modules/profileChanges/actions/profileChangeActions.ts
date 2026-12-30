"use server";

import { hrisProfileChangesService } from "@/api/modules/profileChanges";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { DetailsRequestPayload, DetailsRequestResult } from "@/models/profileChanges";

export async function approveProfileChangesAction(ids: string[]): Promise<ActionResult<void>> {
  return runAction("approveProfileChangesAction", () => hrisProfileChangesService.approve(ids));
}

export async function declineProfileChangesAction(input: { ids: string[]; comment: string | null }): Promise<ActionResult<void>> {
  return runAction("declineProfileChangesAction", () => hrisProfileChangesService.decline(input.ids, input.comment));
}

export async function takeBackProfileChangeAction(id: string): Promise<ActionResult<void>> {
  return runAction("takeBackProfileChangeAction", () => hrisProfileChangesService.takeBack(id));
}

export async function requestDetailsAction(payload: DetailsRequestPayload): Promise<ActionResult<DetailsRequestResult>> {
  return runAction("requestDetailsAction", () => hrisProfileChangesService.ask(payload));
}
