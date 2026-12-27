import { errorCodes } from "@/lib/errors/codes";
import type { AutomationDefinition } from "@/models/automations";
import { messageForCode } from "@/lib/errors/errorMessages";
import { draftInEditorAction } from "./noddoAiActions";

/** What the AI window shows for one prompt. */
export type AiReply =
  | { kind: "notConnected" }
  | { kind: "draft"; definition: AutomationDefinition; message: string; changedSteps: number }
  | { kind: "cantDo"; message: string; definition: AutomationDefinition; changedSteps: number }
  | { kind: "error" };

/** Steps that differ from the definition before, so the window can say how much changed. */
export const changedSteps = (before: AutomationDefinition, after: AutomationDefinition): number => {
  const old = new Map(before.steps.map((s) => [s.id, JSON.stringify(s)]));
  return after.steps.filter((s) => old.get(s.id) !== JSON.stringify(s)).length + Math.max(0, before.steps.length - after.steps.length);
};

/**
 * The editor's noddo AI: the assistant drafts from the prompt and the definition on the canvas. A refusal that means
 * there is no assistant here reads as "not connected"; any other refusal is said in its own words, the definition
 * untouched.
 */
export const noddoAiDraft = async (
  prompt: string,
  definition: AutomationDefinition,
  /** The conversation the editor goes on with — the chat it was opened from — kept up to date by each answer. */
  conversation?: { id: string | null },
): Promise<AiReply> => {
  const reply = await draftInEditorAction(prompt, definition, conversation?.id ?? null);
  if (reply.kind === "drafted" && conversation) conversation.id = reply.conversationId;
  if (reply.kind === "failed") return { kind: "error" };
  if (reply.kind === "refused") {
    if (reply.code === errorCodes.assistant.UNAVAILABLE) return { kind: "notConnected" };
    return { kind: "cantDo", message: messageForCode(reply.code, undefined, reply.params), definition, changedSteps: 0 };
  }
  const { draft } = reply;
  const changed = changedSteps(definition, draft.definition);
  return draft.outcome === "draft"
    ? { kind: "draft", definition: draft.definition, message: draft.message, changedSteps: changed }
    : { kind: "cantDo", definition: draft.definition, message: draft.message, changedSteps: changed };
};

/** One turn of the conversation in the AI window. */
export type AiTurn = { id: number; prompt: string; reply: AiReply | null; undone?: boolean };
