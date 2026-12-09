import type { AutomationDefinition } from "@/models/automations";

/**
 * The one seam noddo AI will fill. Until connected every prompt is answered `notConnected` and the editor keeps the
 * text.
 */
export type AiReply =
  | { kind: "notConnected" }
  | { kind: "draft"; definition: AutomationDefinition; message: string; changedSteps: number }
  | { kind: "cantDo"; message: string; definition: AutomationDefinition; changedSteps: number }
  | { kind: "error" };

export const noddoAiDraft = async (_prompt: string, _definition: AutomationDefinition): Promise<AiReply> => ({ kind: "notConnected" });

/** One turn of the conversation in the AI window. */
export type AiTurn = { id: number; prompt: string; reply: AiReply | null; undone?: boolean };
