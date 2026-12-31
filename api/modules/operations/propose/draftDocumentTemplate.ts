// Past the assistant's barrel on purpose: the barrel holds the loop, which reads this registry.
import { changeTemplate, writeTemplate, type TemplateChange } from "@/api/modules/assistant/templates/drafting";
import { templateVocabulary } from "@/api/modules/assistant/templates/writing";
import { currentTurn, type TurnScope } from "@/api/modules/assistant/turnScope";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";
import { parseDoc, serializeDoc } from "@/components/modules/hub/document/doc";
import type { TemplateSigner } from "@/models/documentTemplates";
import type { Operation, OperationError } from "../operation";

/** A document template drafted in the chat: the text as the editor stores it, and who signs. */
export type DocumentDraftCard = { name: string; body: string; signers: TemplateSigner[]; category: { id: string; name: string } | null };

/** Changes to the template open in the editor, shown in its text for the person to keep or undo. */
export type TemplateEditEvent = { templateId: string; changes: TemplateChange[] };

const UNAVAILABLE: OperationError = { error: { code: "UNAVAILABLE", message: "Drafting is only available in the assistant's chat." } };
const refused = (code: string, message: string): OperationError => ({ error: { code, message } });
const callOf = (turn: TurnScope) => ({ client: turn.client, turnId: turn.turnId, model: turn.draftModel, maxTokens: turn.maxTokens, today: turn.today });

export const documentDraftOf = (value: unknown): DocumentDraftCard | null => {
  if (typeof value !== "object" || value === null || !("documentDraft" in value)) return null;
  const d = (value as { documentDraft?: Partial<DocumentDraftCard> }).documentDraft;
  return d && typeof d.name === "string" && typeof d.body === "string" && Array.isArray(d.signers)
    ? { name: d.name, body: d.body, signers: d.signers, category: d.category ?? null }
    : null;
};

export const templateEditOf = (value: unknown): TemplateEditEvent | null => {
  if (typeof value !== "object" || value === null || !("templateEdit" in value)) return null;
  const e = (value as { templateEdit?: Partial<TemplateEditEvent> }).templateEdit;
  return e && typeof e.templateId === "string" && Array.isArray(e.changes) ? { templateId: e.templateId, changes: e.changes } : null;
};

export const draftDocumentTemplate: Operation<Record<string, never>> = {
  name: "draft_document_template",
  description:
    "Drafts a document template — the text of a contract, an agreement, a letter or a policy the company makes documents from, with fields and places to sign (\"make a confidentiality agreement for contractors\"). Shown as a card the person opens in the editor; nothing is created until they open it, and only they publish it. Takes no arguments: the drafting reads the person's latest message. A checklist of tasks for a joiner or a leaver is draft_lifecycle_template; a page for the hub is draft_hub_page.",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const turn = currentTurn();
    if (!turn) return UNAVAILABLE;
    // Whoever may not write templates is refused here, before a text is paid for.
    await hrisApiDocumentTemplatesService.list();
    const { fields, categories } = await templateVocabulary(turn.personId);
    const text = await writeTemplate(callOf(turn), turn.question, { fields, categories: categories.map((c) => c.name), files: turn.files });
    if (!text) return refused("NO_DRAFT", "The document could not be drafted from this request.");
    const documentDraft: DocumentDraftCard = {
      name: text.name,
      body: serializeDoc({ type: "doc", content: text.blocks }),
      signers: text.signers,
      category: categories.find((c) => c.name === text.category) ?? null,
    };
    return { documentDraft, note: "Shown to the person as a card. Nothing is created until they open it in the editor, and only they publish it." };
  },
};

export const editDocumentTemplate: Operation<Record<string, never>> = {
  name: "edit_document_template",
  description:
    "Changes the text of the document template the person has open in the editor (\"make the notice two weeks\", \"add a paragraph about equipment\"); the context says when one is open. The changes are marked in the text there and the person keeps or undoes each. Takes no arguments: it reads the person's latest message. Who signs, the time to sign and the category are changed by the person in the editor's Settings.",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const turn = currentTurn();
    if (!turn) return UNAVAILABLE;
    if (!turn.openTemplateId) {
      return refused("NOT_OPEN", "No document template is open in the editor. The person opens one in Settings, Document templates (/settings/people/document-templates) first.");
    }
    const template = await hrisApiDocumentTemplatesService.get(turn.openTemplateId);
    if (template.archivedAt) return refused("ARCHIVED", "This template is archived. The person unarchives it first.");
    if (template.writing) return refused("BEING_WRITTEN", "The draft is still being written. Ask again when it is done.");
    const { fields } = await templateVocabulary(turn.personId);
    const changes = await changeTemplate(callOf(turn), turn.question, parseDoc(template.draftBody), template.signers, fields);
    if (!changes) return refused("NO_DRAFT", "The change could not be drafted from this request.");
    if (changes.length === 0) return refused("NOTHING_CHANGED", "Nothing in the text could be changed for this request. Say what stands in the way.");
    return { templateEdit: { templateId: template.id, changes } satisfies TemplateEditEvent };
  },
};
