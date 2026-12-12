import { ApiError } from "@/components/clients/exceptions";
import type { AutomationDefinition } from "@/models/automations";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import { modelClient } from "./client";
import { draftDefinition, type Draft } from "./drafting";
import { draftReport, type ReportDraft } from "./reportDrafting";
import { assistantTurns, type TurnStart } from "./turns";

export type EditorReply<D> =
  | { kind: "drafted"; draft: D; conversationId: string }
  | { kind: "refused"; code: string; params?: string[] }
  | { kind: "failed" };

export type EditorDraft = EditorReply<Draft>;
export type ReportEditorDraft = EditorReply<ReportDraft>;

const refusalOf = (error: unknown) =>
  error instanceof ApiError && error.code?.startsWith("AST") ? { kind: "refused" as const, code: error.code, params: error.params } : null;

/**
 * One prompt of an editor's noddo AI, on a turn of its own so the limits and the budget hold. With a conversation —
 * the chat the draft was opened from — the prompt and the answer's words join it, so the chat reads on as one
 * conversation; the drafted definition itself stays in the editor until its author saves it.
 */
const onTurn = async <D extends { message: string }>(
  prompt: string,
  conversationId: string | null,
  draft: (turn: TurnStart) => Promise<D | null>,
): Promise<EditorReply<D>> => {
  let turn: TurnStart;
  try {
    turn = await assistantTurns.open({
      conversationId,
      question: prompt,
      append: [{ role: "user", content: [{ type: "text", text: prompt }] }],
    });
  } catch (error) {
    const refused = refusalOf(error);
    if (refused) return refused;
    throw error;
  }
  let outcome: "DONE" | "FAILED" = "FAILED";
  let answer: string | null = null;
  try {
    const drafted = await draft(turn);
    if (!drafted) return { kind: "failed" };
    outcome = "DONE";
    answer = drafted.message;
    return { kind: "drafted", draft: drafted, conversationId: turn.conversationId };
  } catch (error) {
    return refusalOf(error) ?? { kind: "failed" };
  } finally {
    await assistantTurns
      .finish(turn.turnId, {
        outcome,
        // A chat that already has a title keeps it.
        title: turn.newConversation ? prompt.slice(0, 120) : null,
        append: answer ? [{ role: "assistant", content: [{ type: "text", text: answer }] }] : [],
      })
      .catch(() => undefined);
  }
};

const callOf = (turn: TurnStart) => ({
  client: modelClient(turn.provider, turn.models.small),
  turnId: turn.turnId,
  model: turn.models.draft,
  maxTokens: turn.limits.maxTokens,
  today: `${turn.context.today} (${turn.context.companyZone})`,
});

/** The automation editor's noddo AI: the same drafting call the chat's draft_automation makes. */
export const draftForEditor = (
  prompt: string,
  current: AutomationDefinition,
  conversationId: string | null = null,
): Promise<EditorDraft> => onTurn(prompt, conversationId, (turn) => draftDefinition(callOf(turn), prompt, current));

/** The report editor's noddo AI: a change to the report being edited, checked as propose_report checks one. */
export const draftReportForEditor = (
  prompt: string,
  current: ReportDefinition | null,
  conversationId: string | null = null,
): Promise<ReportEditorDraft> => onTurn(prompt, conversationId, (turn) => draftReport(callOf(turn), prompt, current));
