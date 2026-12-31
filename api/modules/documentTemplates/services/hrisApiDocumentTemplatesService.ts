import { ApiError } from "@/components/clients/exceptions";
import { errorCodes } from "@/lib/errors/codes";
import { hrisApiDocumentTemplatesClient } from "@/api/modules/documentTemplates/clients";
import type { DocumentTemplate, DraftedTemplate, TemplateCreate, TemplateDraft, TemplatePatch, TemplateSigner, TypedValues } from "@/models/documentTemplates";

/** Names tried before a taken one is refused. */
const NAME_TRIES = 20;

/**
 * The seam for document templates: every transport calls this. Who may write one, and who may make a document for a
 * person, is Java's answer.
 */
export class HrisApiDocumentTemplatesService {
  list = (archived = false) => hrisApiDocumentTemplatesClient.list(archived);
  get = (id: string) => hrisApiDocumentTemplatesClient.get(id);
  fields = (userId: string) => hrisApiDocumentTemplatesClient.fields(userId);
  versions = (id: string) => hrisApiDocumentTemplatesClient.versions(id);
  changes = (id: string, from: string, to: string) => hrisApiDocumentTemplatesClient.changes(id, from, to);
  readiness = (id: string, userId: string) => hrisApiDocumentTemplatesClient.readiness(id, userId);
  archiveImpact = (id: string) => hrisApiDocumentTemplatesClient.archiveImpact(id);
  restoreImpact = (id: string) => hrisApiDocumentTemplatesClient.restoreImpact(id);
  export = (id: string, version: string | null) => hrisApiDocumentTemplatesClient.export(id, version);
  preview = (id: string, userId: string | null, version: string | null) => hrisApiDocumentTemplatesClient.preview(id, userId, version);
  previewForPerson = (id: string, userId: string, values: TypedValues) =>
    hrisApiDocumentTemplatesClient.previewForPerson(id, userId, values);

  create = (write: TemplateCreate) => hrisApiDocumentTemplatesClient.create(write);
  /** A template with its text and its signers at once; a taken name gets a number, since nobody is there to type another. */
  createDrafted = async (draft: DraftedTemplate): Promise<DocumentTemplate> => {
    const make = (name: string) => hrisApiDocumentTemplatesClient.create({ name, categoryId: draft.categoryId });
    let made: { id: string } | null = null;
    for (let n = 1; !made; n++) {
      try {
        made = await make(n === 1 ? draft.name : `${draft.name} ${n}`);
      } catch (error) {
        if (n >= NAME_TRIES || !(error instanceof ApiError) || error.code !== errorCodes.document.DOCUMENT_TEMPLATE_NAME_TAKEN) throw error;
      }
    }
    try {
      const { version } = await hrisApiDocumentTemplatesClient.get(made.id);
      return await hrisApiDocumentTemplatesClient.saveDraft(made.id, { body: draft.body, signers: draft.signers, version });
    } catch (error) {
      await hrisApiDocumentTemplatesClient.remove(made.id).catch(() => undefined);
      throw error;
    }
  };
  saveDraft = (id: string, draft: TemplateDraft) => hrisApiDocumentTemplatesClient.saveDraft(id, draft);
  update = (id: string, patch: TemplatePatch) => hrisApiDocumentTemplatesClient.update(id, patch);
  publish = (id: string, note: string | null) => hrisApiDocumentTemplatesClient.publish(id, note);
  restore = (id: string, version: number) => hrisApiDocumentTemplatesClient.restore(id, version);
  duplicate = (id: string) => hrisApiDocumentTemplatesClient.duplicate(id);
  unarchive = (id: string) => hrisApiDocumentTemplatesClient.unarchive(id);
  remove = (id: string) => hrisApiDocumentTemplatesClient.remove(id);
  imports = () => hrisApiDocumentTemplatesClient.imports();
  importGoogle = (link: string) => hrisApiDocumentTemplatesClient.importGoogle(link);
  retryImport = (id: string) => hrisApiDocumentTemplatesClient.retryImport(id);
  dismissImport = (id: string) => hrisApiDocumentTemplatesClient.dismissImport(id);
  /** An empty draft only its writer may write into, until it is finished or failed. */
  beginWriting = (name: string) => hrisApiDocumentTemplatesClient.beginWriting(name);
  saveWriting = (id: string, text: string) => hrisApiDocumentTemplatesClient.saveWriting(id, text);
  finishWriting = (id: string, write: { body: string; name: string; signers: TemplateSigner[] }) =>
    hrisApiDocumentTemplatesClient.finishWriting(id, write);
  failWriting = (id: string) => hrisApiDocumentTemplatesClient.failWriting(id);
  generate = (id: string, userId: string, values: TypedValues) => hrisApiDocumentTemplatesClient.generate(id, userId, values);
}

export const hrisApiDocumentTemplatesService = new HrisApiDocumentTemplatesService();
