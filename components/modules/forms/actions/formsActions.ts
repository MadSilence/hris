"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { hrisApiFormsService } from "@/api/modules/forms/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { Answers, AudiencePreview, FileAnswer, Form, FormAudience, FormWrite } from "@/models/forms";

export async function createFormAction(write: FormWrite): Promise<ActionResult<Form>> {
  return runAction("createFormAction", () => hrisApiFormsService.create(write));
}

export async function updateFormAction(input: { id: string; write: FormWrite }): Promise<ActionResult<Form>> {
  return runAction("updateFormAction", () => hrisApiFormsService.update(input.id, input.write));
}

export async function duplicateFormAction(id: string): Promise<ActionResult<Form>> {
  return runAction("duplicateFormAction", () => hrisApiFormsService.duplicate(id));
}

export async function copyFormForAction(input: { id: string; usedBy: string }): Promise<ActionResult<Form>> {
  return runAction("copyFormForAction", () => hrisApiFormsService.copyFor(input.id, input.usedBy));
}

export async function deleteFormAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteFormAction", () => hrisApiFormsService.remove(id));
}

export async function archiveFormAction(id: string): Promise<ActionResult<Form>> {
  return runAction("archiveFormAction", () => hrisApiFormsService.archive(id));
}

export async function unarchiveFormAction(id: string): Promise<ActionResult<Form>> {
  return runAction("unarchiveFormAction", () => hrisApiFormsService.unarchive(id));
}

/** "{n} people get the form" — a read that carries a filter, so it is a POST. */
export async function previewFormAudienceAction(to: FormAudience): Promise<ActionResult<AudiencePreview>> {
  return runAction("previewFormAudienceAction", () => hrisApiFormsService.audience(to));
}

export async function closeSendingAction(id: string): Promise<ActionResult<void>> {
  return runAction("closeSendingAction", () => hrisApiFormsService.close(id));
}

/** @param dueOn the day it closes itself from now on; none keeps the one it had, which must not have passed */
export async function reopenSendingAction(id: string, dueOn: string | null = null): Promise<ActionResult<void>> {
  return runAction("reopenSendingAction", () => hrisApiFormsService.reopen(id, dueOn));
}

export async function moveSendingDueAction(id: string, dueOn: string): Promise<ActionResult<void>> {
  return runAction("moveSendingDueAction", () => hrisApiFormsService.moveDue(id, dueOn));
}

/** Answers given on a form's personal link. Nobody is signed in: the backend reads the token on every call. */
export async function submitFormLinkAction(input: { token: string; answers: Answers }): Promise<ActionResult<void>> {
  return runAction("submitFormLinkAction", () => hrisApiFormsService.linkSubmit(input.token, input.answers));
}

export async function formLinkFileAction(form: FormData): Promise<ActionResult<FileAnswer>> {
  return runAction("formLinkFileAction", async () => {
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("No file was attached.");
    return hrisApiFormsService.linkFile(String(form.get("token") ?? ""), file);
  });
}

export async function saveFormDraftAction(input: { recipientId: string; answers: Answers }): Promise<ActionResult<void>> {
  return runAction("saveFormDraftAction", () => hrisApiFormsService.draft(input.recipientId, input.answers));
}

export async function submitFormAction(input: { recipientId: string; answers: Answers }): Promise<ActionResult<void>> {
  return runAction("submitFormAction", () => hrisApiFormsService.submit(input.recipientId, input.answers));
}
