import { ApiError } from "@/components/clients/exceptions";
import type { AutomationDefinition } from "@/models/automations";
import { modelClient } from "./client";
import { draftDefinition, type Draft } from "./drafting";
import { assistantTurns } from "./turns";

export type EditorDraft =
  | { kind: "drafted"; draft: Draft }
  | { kind: "refused"; code: string; params?: string[] }
  | { kind: "failed" };

/**
 * The automation editor's noddo AI: the same drafting call the chat's draft_automation makes, on a turn of its own so
 * the limits and the budget hold. Nothing is saved — the editor shows the draft and its author saves it.
 */
export const draftForEditor = async (prompt: string, current: AutomationDefinition): Promise<EditorDraft> => {
  let turn;
  try {
    turn = await assistantTurns.open({
      conversationId: null,
      question: prompt,
      append: [{ role: "user", content: [{ type: "text", text: prompt }] }],
    });
  } catch (error) {
    if (error instanceof ApiError && error.code?.startsWith("AST")) return { kind: "refused", code: error.code, params: error.params };
    throw error;
  }
  let outcome: "DONE" | "FAILED" = "FAILED";
  try {
    const draft = await draftDefinition(
      {
        client: modelClient(turn.provider, turn.models.small),
        turnId: turn.turnId,
        model: turn.models.draft,
        maxTokens: turn.limits.maxTokens,
      },
      prompt,
      current,
    );
    if (!draft) return { kind: "failed" };
    outcome = "DONE";
    return { kind: "drafted", draft };
  } catch (error) {
    if (error instanceof ApiError && error.code?.startsWith("AST")) return { kind: "refused", code: error.code, params: error.params };
    return { kind: "failed" };
  } finally {
    await assistantTurns.finish(turn.turnId, { outcome, title: prompt.slice(0, 120), append: [] }).catch(() => undefined);
  }
};
