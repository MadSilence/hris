"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiFormsService } from "@/api/modules/forms/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type { Answers, AudiencePreview, FileAnswer, Form, FormAudience, FormWrite } from "@/models/forms";

async function run<T>(context: string, body: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await body() };
  } catch (error) {
    return toActionError(error, context);
  }
}

export async function createFormAction(write: FormWrite): Promise<ActionResult<Form>> {
  return run("createFormAction", () => hrisApiFormsService.create(write));
}

export async function updateFormAction(input: { id: string; write: FormWrite }): Promise<ActionResult<Form>> {
  return run("updateFormAction", () => hrisApiFormsService.update(input.id, input.write));
}

export async function duplicateFormAction(id: string): Promise<ActionResult<Form>> {
  return run("duplicateFormAction", () => hrisApiFormsService.duplicate(id));
}

export async function copyFormForAction(input: { id: string; usedBy: string }): Promise<ActionResult<Form>> {
  return run("copyFormForAction", () => hrisApiFormsService.copyFor(input.id, input.usedBy));
}

export async function deleteFormAction(id: string): Promise<ActionResult<void>> {
  return run("deleteFormAction", () => hrisApiFormsService.remove(id));
}

export async function archiveFormAction(id: string): Promise<ActionResult<Form>> {
  return run("archiveFormAction", () => hrisApiFormsService.archive(id));
}

export async function unarchiveFormAction(id: string): Promise<ActionResult<Form>> {
  return run("unarchiveFormAction", () => hrisApiFormsService.unarchive(id));
}

/** "{n} people get the form" — a read that carries a filter, so it is a POST. */
export async function previewFormAudienceAction(to: FormAudience): Promise<ActionResult<AudiencePreview>> {
  return run("previewFormAudienceAction", () => hrisApiFormsService.audience(to));
}

export async function closeSendingAction(id: string): Promise<ActionResult<void>> {
  return run("closeSendingAction", () => hrisApiFormsService.close(id));
}

/** @param dueOn the day it closes itself from now on; none keeps the one it had, which must not have passed */
export async function reopenSendingAction(id: string, dueOn: string | null = null): Promise<ActionResult<void>> {
  return run("reopenSendingAction", () => hrisApiFormsService.reopen(id, dueOn));
}

export async function moveSendingDueAction(id: string, dueOn: string): Promise<ActionResult<void>> {
  return run("moveSendingDueAction", () => hrisApiFormsService.moveDue(id, dueOn));
}

/** Answers given on a form's personal link. Nobody is signed in: the backend reads the token on every call. */
export async function submitFormLinkAction(input: { token: string; answers: Answers }): Promise<ActionResult<void>> {
  return run("submitFormLinkAction", () => hrisApiFormsService.linkSubmit(input.token, input.answers));
}

export async function formLinkFileAction(form: FormData): Promise<ActionResult<FileAnswer>> {
  return run("formLinkFileAction", async () => {
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("No file was attached.");
    return hrisApiFormsService.linkFile(String(form.get("token") ?? ""), file);
  });
}

export async function saveFormDraftAction(input: { recipientId: string; answers: Answers }): Promise<ActionResult<void>> {
  return run("saveFormDraftAction", () => hrisApiFormsService.draft(input.recipientId, input.answers));
}

export async function submitFormAction(input: { recipientId: string; answers: Answers }): Promise<ActionResult<void>> {
  return run("submitFormAction", () => hrisApiFormsService.submit(input.recipientId, input.answers));
}
