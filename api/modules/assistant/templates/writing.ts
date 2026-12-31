import { ApiError } from "@/components/clients/exceptions";
import { serializeDoc } from "@/components/modules/hub/document/doc";
import { hrisDocumentsService } from "@/api/modules/documents/services/hrisDocumentsService";
import { hrisApiDocumentTemplatesService } from "@/api/modules/documentTemplates/services";
import { modelClient } from "../client";
import type { DraftCall } from "../draftWithRepair";
import { attachedFile } from "../prompt";
import { assistantTurns, type TurnStart } from "../turns";
import { matchBlanks, writeTemplate, type Blank, type DraftField, type TemplateText } from "./drafting";
import { wordsToWrite } from "./markup";

/** How often the text written so far is stored, where the editor reads it from. */
const SAVE_EVERY_MS = 1200;

const MAX_FILES = 3;
const MAX_FILE_CHARS = 60_000;

type Refused = { kind: "refused"; code: string; params?: string[] };
export type BegunTemplate = { kind: "begun"; id: string; conversationId: string } | Refused | { kind: "failed" };
export type MatchedBlanks = { kind: "matched"; fields: Record<string, string> } | Refused | { kind: "failed" };

const refusalOf = (error: unknown): Refused | null =>
  error instanceof ApiError && error.code?.startsWith("AST") ? { kind: "refused", code: error.code, params: error.params } : null;

const callOf = (turn: TurnStart): DraftCall => ({
  client: modelClient(turn.provider, turn.models.small),
  turnId: turn.turnId,
  model: turn.models.draft,
  maxTokens: turn.limits.maxTokens,
  today: `${turn.context.today} (${turn.context.companyZone})`,
});

/** The fields a text may use and the company's categories, as the person may see them. */
export const templateVocabulary = async (personId: string): Promise<{ fields: DraftField[]; categories: { id: string; name: string }[] }> => {
  const [fields, categories] = await Promise.all([
    hrisApiDocumentTemplatesService.fields(personId),
    hrisDocumentsService.getCategories().catch(() => []),
  ]);
  return {
    fields: fields.map(({ key, name }) => ({ key, name })),
    categories: categories.map(({ id, name }) => ({ id, name })),
  };
};

const bodyOf = (text: TemplateText) => serializeDoc({ type: "doc", content: text.blocks });
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Stores the text as it grows, one request at a time and only its latest state. */
const keeper = (id: string) => {
  let latest: TemplateText | null = null;
  let running: Promise<void> | null = null;
  let stop = () => undefined as void;
  const stopped = new Promise<void>((resolve) => {
    stop = () => resolve();
  });
  let over = false;
  const run = async () => {
    while (latest && !over) {
      const text = latest;
      latest = null;
      // A part that was not stored is in the next one.
      await hrisApiDocumentTemplatesService.saveWriting(id, bodyOf(text)).catch(() => undefined);
      await Promise.race([pause(SAVE_EVERY_MS), stopped]);
    }
    running = null;
  };
  return {
    offer: (text: TemplateText) => {
      latest = text;
      running ??= run();
    },
    close: async () => {
      over = true;
      stop();
      await running;
    },
  };
};

const write = async (turn: TurnStart, id: string, description: string, files: string[]): Promise<{ name: string; toWrite: string[] } | null> => {
  const { fields, categories } = await templateVocabulary(turn.context.personId);
  const kept = keeper(id);
  let text: TemplateText | null;
  try {
    text = await writeTemplate(callOf(turn), description, { fields, categories: categories.map((c) => c.name), files }, kept.offer);
  } finally {
    await kept.close();
  }
  if (!text) return null;
  const made = await hrisApiDocumentTemplatesService.finishWriting(id, { body: bodyOf(text), name: text.name, signers: text.signers });
  const category = categories.find((c) => c.name === text.category);
  if (category) await hrisApiDocumentTemplatesService.update(id, { categoryId: category.id, version: made.version }).catch(() => undefined);
  return { name: made.name, toWrite: wordsToWrite(text.blocks) };
};

/**
 * Begins a template from the person's description: the template is there at once, empty and closed to everybody, and
 * `later` runs the writing after the answer has gone. A text that did not work out takes the template with it.
 */
export const beginTemplate = async (
  { description, name, files }: { description: string; name: string; files: { name: string; text: string }[] },
  later: (work: () => Promise<void>) => void,
): Promise<BegunTemplate> => {
  const attached = files.slice(0, MAX_FILES).map((f) => attachedFile(f.name.slice(0, 200), f.text.slice(0, MAX_FILE_CHARS)));
  let turn: TurnStart;
  try {
    turn = await assistantTurns.open({
      conversationId: null,
      question: description,
      append: [{ role: "user", content: [...attached, description].map((text) => ({ type: "text", text })) }],
    });
  } catch (error) {
    const refused = refusalOf(error);
    if (refused) return refused;
    throw error;
  }
  const finish = (answer: string | null) =>
    assistantTurns
      .finish(turn.turnId, {
        outcome: answer ? "DONE" : "FAILED",
        title: description.slice(0, 120),
        append: answer ? [{ role: "assistant", content: [{ type: "text", text: answer }] }] : [],
      })
      .catch(() => undefined);

  let id: string;
  try {
    id = (await hrisApiDocumentTemplatesService.beginWriting(name)).id;
  } catch (error) {
    await finish(null);
    throw error;
  }
  later(async () => {
    const made = await write(turn, id, description, attached).catch(() => null);
    if (!made) await hrisApiDocumentTemplatesService.failWriting(id).catch(() => undefined);
    await finish(
      made &&
        `Wrote the draft of the document template "${made.name}" (template id ${id}), not published.${made.toWrite.length > 0 ? ` Left for the person to write: ${made.toWrite.join("; ")}.` : ""}`,
    );
  });
  return { kind: "begun", id, conversationId: turn.conversationId };
};

/** The field each blank of an imported text most likely is, on a turn of its own. */
export const matchTemplateBlanks = async (blanks: Blank[]): Promise<MatchedBlanks> => {
  const question = "Match the blanks of an imported document to fields.";
  let turn: TurnStart;
  try {
    turn = await assistantTurns.open({ conversationId: null, question, append: [{ role: "user", content: [{ type: "text", text: question }] }] });
  } catch (error) {
    const refused = refusalOf(error);
    if (refused) return refused;
    throw error;
  }
  let found: Record<string, string> | null = null;
  try {
    const { fields } = await templateVocabulary(turn.context.personId);
    found = await matchBlanks(callOf(turn), blanks, fields);
    return found ? { kind: "matched", fields: found } : { kind: "failed" };
  } catch (error) {
    return refusalOf(error) ?? { kind: "failed" };
  } finally {
    await assistantTurns.finish(turn.turnId, { outcome: found ? "DONE" : "FAILED", title: null, append: [] }).catch(() => undefined);
  }
};
