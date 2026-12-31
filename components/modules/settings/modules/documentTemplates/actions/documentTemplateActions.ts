"use server";

import { after } from "next/server";
import { withBearer } from "@/api/clients/hrisApiClient/bearerScope";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { beginTemplate, matchTemplateBlanks, type AttachedText, type BegunTemplate, type Blank, type MatchedBlanks } from "@/api/modules/assistant";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { DocumentTemplate, DraftedTemplate, TemplateCreate, TemplateDraft, TemplateImport, TemplatePatch, TypedValues } from "@/models/documentTemplates";

export async function createTemplateAction(write: TemplateCreate): Promise<ActionResult<{ id: string }>> {
  return runAction("createTemplateAction", () => hrisApiDocumentTemplatesService.create(write));
}

export async function saveTemplateDraftAction(input: { id: string; draft: TemplateDraft }): Promise<ActionResult<DocumentTemplate>> {
  return runAction("saveTemplateDraftAction", () => hrisApiDocumentTemplatesService.saveDraft(input.id, input.draft));
}

export async function updateTemplateAction(input: { id: string; patch: TemplatePatch }): Promise<ActionResult<DocumentTemplate>> {
  return runAction("updateTemplateAction", () => hrisApiDocumentTemplatesService.update(input.id, input.patch));
}

export async function publishTemplateAction(input: { id: string; note: string | null }): Promise<ActionResult<DocumentTemplate>> {
  return runAction("publishTemplateAction", () => hrisApiDocumentTemplatesService.publish(input.id, input.note));
}

export async function restoreTemplateVersionAction(input: { id: string; version: number }): Promise<ActionResult<DocumentTemplate>> {
  return runAction("restoreTemplateVersionAction", () => hrisApiDocumentTemplatesService.restore(input.id, input.version));
}

export async function duplicateTemplateAction(id: string): Promise<ActionResult<DocumentTemplate>> {
  return runAction("duplicateTemplateAction", () => hrisApiDocumentTemplatesService.duplicate(id));
}

export async function unarchiveTemplateAction(id: string): Promise<ActionResult<DocumentTemplate>> {
  return runAction("unarchiveTemplateAction", () => hrisApiDocumentTemplatesService.unarchive(id));
}

export async function deleteTemplateAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteTemplateAction", () => hrisApiDocumentTemplatesService.remove(id));
}

export async function createDraftedTemplateAction(draft: DraftedTemplate): Promise<ActionResult<DocumentTemplate>> {
  return runAction("createDraftedTemplateAction", () => hrisApiDocumentTemplatesService.createDrafted(draft));
}

export async function importGoogleDocumentAction(link: string): Promise<ActionResult<TemplateImport>> {
  return runAction("importGoogleDocumentAction", () => hrisApiDocumentTemplatesService.importGoogle(link));
}

export async function retryImportAction(id: string): Promise<ActionResult<TemplateImport>> {
  return runAction("retryImportAction", () => hrisApiDocumentTemplatesService.retryImport(id));
}

export async function dismissImportAction(id: string): Promise<ActionResult<void>> {
  return runAction("dismissImportAction", () => hrisApiDocumentTemplatesService.dismissImport(id));
}

/** Longer than a text takes to write: the writing outlives this answer and cannot renew the session. */
const WRITING_TOKEN_SECONDS = 300;

/** Begins a template noddo AI writes; the writing goes on after the answer, whether or not the page stays open. */
export async function draftTemplateWithAiAction(input: {
  description: string;
  name: string;
  files: AttachedText[];
}): Promise<ActionResult<BegunTemplate>> {
  return runAction("draftTemplateWithAiAction", async () => {
    const token = await hrisApiClient.freshSessionToken(WRITING_TOKEN_SECONDS);
    return beginTemplate(input, (work) => after(() => (token ? withBearer(token, work) : work())));
  });
}

export async function matchBlanksAction(blanks: Blank[]): Promise<ActionResult<MatchedBlanks>> {
  return runAction("matchBlanksAction", () => matchTemplateBlanks(blanks));
}

/** A PDF of the published version, filed in the person's Documents. */
export async function generateDocumentAction(input: { id: string; userId: string; values: TypedValues }): Promise<ActionResult<void>> {
  return runAction("generateDocumentAction", async () => {
    await hrisApiDocumentTemplatesService.generate(input.id, input.userId, input.values);
  });
}
