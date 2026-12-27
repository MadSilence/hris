import { errorCodes } from "@/lib/errors/codes";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import { messageForCode } from "@/lib/errors/errorMessages";
import { draftReportInEditorAction } from "./reportAiActions";

/** What the report editor's AI window shows for one prompt. */
export type ReportAiReply =
  | { kind: "notConnected" }
  | { kind: "draft"; definition: ReportDefinition; name: string; message: string }
  | { kind: "cantDo"; definition: ReportDefinition | null; message: string }
  | { kind: "error" };

/** One turn of the conversation in the AI window. */
export type ReportAiTurn = { id: number; prompt: string; reply: ReportAiReply | null; undone?: boolean };

/**
 * The report editor's noddo AI: the assistant changes the report being edited. A refusal that means there is no
 * assistant here reads as "not connected"; any other refusal is said in its own words, the report untouched.
 */
export const reportAiDraft = async (
  prompt: string,
  definition: ReportDefinition | null,
  conversationId: string | null,
): Promise<{ reply: ReportAiReply; conversationId: string | null }> => {
  const answer = await draftReportInEditorAction(prompt, definition, conversationId);
  if (answer.kind === "failed") return { reply: { kind: "error" }, conversationId };
  if (answer.kind === "refused") {
    if (answer.code === errorCodes.assistant.UNAVAILABLE) return { reply: { kind: "notConnected" }, conversationId };
    return { reply: { kind: "cantDo", definition: null, message: messageForCode(answer.code, undefined, answer.params) }, conversationId };
  }
  const { draft } = answer;
  return {
    reply:
      draft.outcome === "draft"
        ? { kind: "draft", definition: draft.definition, name: draft.name, message: draft.message }
        : { kind: "cantDo", definition: draft.definition, message: draft.message },
    conversationId: answer.conversationId,
  };
};
