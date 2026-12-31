"use server";

import type {
  CreateSendingRequest,
  DocumentSendingDTO,
  SendingPersonRow,
  SendingValues,
} from "@/api/modules/documentSendings/dto";
import { hrisApiDocumentSendingsService } from "@/api/modules/documentSendings/services";
import { ApiError } from "@/components/clients/exceptions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { runAction, toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function createSendingAction(request: CreateSendingRequest): Promise<ActionResult<DocumentSendingDTO>> {
  return runAction("createSendingAction", () => hrisApiDocumentSendingsService.create(request));
}

/** A refusal about a field names it in its values, so the window can say it there. */
export type RetryResult = ActionResult<SendingPersonRow> & { params?: string[] };

export async function retryPersonAction(input: { id: string; recipientId: string; values: SendingValues }): Promise<RetryResult> {
  try {
    const data = await hrisApiDocumentSendingsService.retry(input.id, input.recipientId, input.values);
    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return { ...(await toActionError(error, "retryPersonAction")), params: error instanceof ApiError ? error.params : undefined };
  }
}

export async function retryEverybodyAction(id: string): Promise<ActionResult<DocumentSendingDTO>> {
  return runAction("retryEverybodyAction", () => hrisApiDocumentSendingsService.retryAll(id));
}

export async function remindSendingAction(input: { id: string; userIds: string[] | null }): Promise<ActionResult<{ count: number }>> {
  return runAction("remindSendingAction", () => hrisApiDocumentSendingsService.remind(input.id, input.userIds));
}

export async function cancelSendingAction(input: { id: string; reason: string | null }): Promise<ActionResult<DocumentSendingDTO>> {
  return runAction("cancelSendingAction", () => hrisApiDocumentSendingsService.cancel(input.id, input.reason));
}

export async function dismissSendingAction(id: string): Promise<ActionResult<void>> {
  return runAction("dismissSendingAction", () => hrisApiDocumentSendingsService.dismiss(id));
}
