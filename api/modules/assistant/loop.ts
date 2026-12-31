import { errorCodes } from "@/lib/errors/codes";
import Anthropic from "@anthropic-ai/sdk";
import type {
  ContentBlock,
  MessageCreateParamsBase,
  MessageParam,
  Tool,
  ToolResultBlockParam,
  ToolUseBlock,
} from "@anthropic-ai/sdk/resources/messages";
import { ApiError, UnauthorizedError } from "@/components/clients/exceptions";
import { isOperationError, operationsFor, runOperation } from "@/api/modules/operations";
import { withHealthData } from "@/api/modules/operations/healthScope";
import { modelClient } from "./client";
import { SYSTEM_PROMPT, attachedFile, openTemplateOf, turnContext, type AskedOn } from "./prompt";
import { blocksFor, partialOf, SHOW_TOOL, SHOW_TOOL_NAME, type ShowInput, type ToolRun } from "./answerBlocks";
import type { ProposalEdit } from "@/api/modules/proposals/dto";
import type { AgentCard } from "@/api/modules/operations/propose/draftAgent";
import type { FlowDraftCard } from "@/api/modules/operations/propose/draftAutomation";
import { documentDraftOf, templateEditOf, type DocumentDraftCard, type TemplateEditEvent } from "@/api/modules/operations/propose/draftDocumentTemplate";
import { formDraftOf, type FormDraftCard } from "@/api/modules/operations/propose/draftForm";
import { hubDraftOf, type HubDraftCard } from "@/api/modules/operations/propose/draftHub";
import { roleDraftOf, type RoleDraft } from "@/api/modules/operations/propose/draftRole";
import { policyDraftOf, type PolicyDraftCard } from "@/api/modules/operations/propose/draftPolicy";
import { templateDraftOf, type TemplateDraftCard } from "@/api/modules/operations/propose/draftTemplate";
import type { DataBlock } from "@/components/modules/assistant/model/blocks";
import { withTurn } from "./turnScope";
import { replayable, withoutThinking } from "./history";
import { assistantTurns, type ModelUsage, type StoredMessage, type TurnOutcome, type TurnStart } from "./turns";
import { withoutFaces } from "./answerOnly";

/** Why an answer ended before the model finished it — the panel says each in its own words. */
export type StopReason =
  | "refusal"
  | "cutOff"
  | "repeated"
  | "rounds"
  | "turnSpent"
  | "signedOut"
  | "unavailable";

/** A card the assistant prepared; nothing happens until the person applies it. */
export type ProposalEvent = {
  id: string;
  tool: string;
  summary: unknown;
  decision?: "APPROVE" | "REJECT";
  edit?: ProposalEdit;
  /** A drafted flow, drawn as its draft card with a small map rather than as rows. */
  flow?: FlowDraftCard;
};

/** What the browser reads, one JSON object a line. */
export type ChatEvent =
  | { type: "conversation"; id: string }
  | { type: "working"; tool: string }
  | { type: "text"; text: string }
  | { type: "blocks"; blocks: DataBlock[] }
  /** What the answer could not check, in one plain line under it. */
  | { type: "partial"; text: string }
  | { type: "proposal"; proposal: ProposalEvent }
  | { type: "agent"; agent: AgentCard }
  /** A drafted form: saved only from the form editor the card opens. */
  | { type: "formDraft"; form: FormDraftCard }
  /** A drafted Lifecycle template: created only when the card opens it in the template editor. */
  | { type: "templateDraft"; template: TemplateDraftCard }
  /** A hub post or handbook page: published only by the person, in the hub's own editor. */
  | { type: "hubDraft"; hub: HubDraftCard }
  /** A document template: created only when the card opens it in the editor. */
  | { type: "documentDraft"; document: DocumentDraftCard }
  /** Changes to the template open in the editor: nothing is in its text until the person keeps them there. */
  | { type: "templateEdit"; edit: TemplateEditEvent }
  /** A leave policy: stored only when the person saves it in the policy window. */
  | { type: "policyDraft"; policy: PolicyDraftCard }
  /** A role: stored only when the person saves it on the new role's page. */
  | { type: "roleDraft"; role: RoleDraft }
  | { type: "stopped"; reason: StopReason }
  | { type: "refused"; code: string; params?: string[] }
  | { type: "failed"; requestId?: string }
  | { type: "done" };

/** A file the person attached, as text the browser could read from it. */
export type AttachedText = { name: string; text: string };

export type TurnInput = { conversationId: string | null; question: string; askedOn: AskedOn; files?: AttachedText[] };

type Emit = (event: ChatEvent) => void;

/** Cards one answer may leave: more is a list to review elsewhere, not a chat. */
export const MAX_PROPOSALS = 10;

const tokens = (value: unknown): number => Math.ceil(JSON.stringify(value ?? "").length / 4);

/** The registry as the model reads it, then `show`; the last tool marked so the whole frozen prefix is cached with it. */
const panelTools = (): Tool[] => {
  const ops: Tool[] = operationsFor("panel").map((op) => ({
    name: op.name,
    description: op.description,
    input_schema: op.inputSchema as Tool["input_schema"],
    // A long input streams as it is written; every input is checked against its schema before it runs.
    eager_input_streaming: true,
  }));
  return [...ops, { ...SHOW_TOOL, cache_control: { type: "ephemeral" as const } }];
};

const textOf = (content: ContentBlock[]): string =>
  content
    .filter((b) => b.type === "text")
    .map((b) => (b as { text: string }).text)
    .join("")
    .trim();

const SYSTEM = [{ type: "text" as const, text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" as const } }];

const usageOf = (u: Anthropic.Usage): ModelUsage => ({
  inputTokens: u.input_tokens,
  outputTokens: u.output_tokens,
  cacheReadTokens: u.cache_read_input_tokens ?? 0,
  cacheWriteTokens: u.cache_creation_input_tokens ?? 0,
});

/** A tool's result as the model reads it: cut to the limit, with the cut said, so it does not read a part as all. */
const resultText = (value: unknown, limit: number): string => {
  const text = JSON.stringify(value ?? null);
  if (text.length <= limit) return text;
  return `${text.slice(0, limit)}… [cut: the result was ${text.length} characters; ask for less]`;
};

type ProposalResult = { id?: unknown; summary?: unknown; card?: unknown; edit?: ProposalEdit; flow?: FlowDraftCard };

/** A proposal a propose tool stored: the card the panel draws, in keys the reader's language words. */
const proposalIn = (value: unknown): { id: string; summary: unknown; edit?: ProposalEdit; flow?: FlowDraftCard } | null => {
  if (typeof value !== "object" || value === null || !("proposal" in value)) return null;
  const p = (value as { proposal?: ProposalResult }).proposal;
  if (!p || typeof p.id !== "string") return null;
  return { id: p.id, summary: p.card ?? p.summary ?? null, ...(p.edit ? { edit: p.edit } : {}), ...(p.flow ? { flow: p.flow } : {}) };
};

/** An agent a draft tool returned: drawn as its card, stored nowhere until the person turns it on. */
const agentIn = (value: unknown): AgentCard | null => {
  if (typeof value !== "object" || value === null || !("agent" in value)) return null;
  const a = (value as { agent?: Partial<AgentCard> }).agent;
  return a && typeof a.name === "string" && typeof a.watches === "string" && typeof a.tellsWhen === "string" && Array.isArray(a.tellsIn)
    ? { name: a.name, watches: a.watches, tellsWhen: a.tellsWhen, tellsIn: a.tellsIn }
    : null;
};

/** The model reads a proposal in English words; the card's keys and the edit are the panel's. */
const forModel = (raw: unknown): unknown => {
  const value = withoutFaces(raw);
  const hub = hubDraftOf(value);
  // Its text is in the model's own call already, and a long one would be paid for twice.
  if (hub) return { drafted: hub.title, note: (value as { note?: unknown }).note };
  const document = documentDraftOf(value);
  if (document) return { drafted: document.name, note: (value as { note?: unknown }).note };
  const edit = templateEditOf(value);
  if (edit) return { changed: edit.changes.length, note: "Marked in the text. The person keeps or undoes each change there." };
  if (typeof value !== "object" || value === null || !("proposal" in value)) return value;
  const { proposal, ...rest } = value as { proposal: ProposalResult };
  const { card: _card, edit: _edit, flow: _flow, ...kept } = proposal ?? {};
  return { ...rest, proposal: kept };
};

const refusedBy = (error: unknown): { code: string; params?: string[] } | null =>
  error instanceof ApiError && error.code?.startsWith("AST") ? { code: error.code, params: error.params } : null;

/**
 * One question, answered: opens the turn in Java, calls the model as many rounds as the tools need, runs each tool as
 * the person, and ends the turn whatever happens. Every call is reserved before it is made and settled after; a call
 * that never settles counts as spent when the turn finishes.
 */
export const runTurn = async (input: TurnInput, emit: Emit, signal: AbortSignal): Promise<void> => {
  let start: TurnStart;
  try {
    start = await assistantTurns.open({
      conversationId: input.conversationId,
      question: input.question,
      append: [
        {
          role: "user",
          content: [
            ...(input.files ?? []).map((f) => ({ type: "text", text: attachedFile(f.name, f.text) })),
            { type: "text", text: input.question },
          ],
        },
      ],
    });
  } catch (error) {
    const refused = refusedBy(error);
    if (refused) emit({ type: "refused", ...refused });
    else if (error instanceof UnauthorizedError) emit({ type: "stopped", reason: "signedOut" });
    else emit({ type: "failed", requestId: error instanceof ApiError ? error.requestId : undefined });
    return;
  }
  emit({ type: "conversation", id: start.conversationId });

  const client = modelClient(start.provider, start.models.small);
  const tools = panelTools();
  const model = start.models.chat;
  const messages: MessageParam[] = replayable(start.history).map((m) => ({ role: m.role, content: m.content }) as MessageParam);
  // Stored by the next call's reservation, or by the finish when there is none.
  let unstored: StoredMessage[] = [{ role: "system", content: turnContext(start.context, input.askedOn) }];
  messages.push(...(unstored as MessageParam[]));
  const seen = new Set<string>();
  const proposing = new Set(operationsFor("panel").filter((o) => o.kind === "propose").map((o) => o.name));
  let proposals = 0;
  const runs: ToolRun[] = [];
  const blockContext = { personId: start.context.personId, today: start.context.today };
  const state: { outcome: TurnOutcome; stop: StopReason | null } = { outcome: "DONE", stop: null };
  // An answer opens with its sentence; a round that only drew blocks is asked once more for it.
  let spoke = false;
  let askedForLead = false;
  const end = (why: StopReason, how: TurnOutcome = "STOPPED") => {
    state.stop = why;
    state.outcome = how;
  };

  // The title is the small model's: one call kept back for it.
  const rounds = Math.max(1, start.limits.callsPerTurn - (start.newConversation ? 1 : 0));
  try {
    for (let round = 0; ; round++) {
      if (round >= rounds) {
        end("rounds");
        break;
      }
      const request: MessageCreateParamsBase = {
        model,
        max_tokens: start.limits.maxTokens,
        system: SYSTEM,
        tools,
        messages,
        output_config: { effort: "low" },
      };
      try {
        await assistantTurns.reserve(start.turnId, {
          model,
          inputTokens: tokens(messages) + tokens(SYSTEM) + tokens(tools),
          outputTokens: start.limits.maxTokens,
          append: unstored,
        });
        unstored = [];
      } catch (error) {
        const refused = refusedBy(error);
        if (refused?.code === errorCodes.assistant.TURN_SPENT) end("turnSpent");
        else if (refused) {
          emit({ type: "refused", ...refused });
          end("turnSpent");
        } else throw error;
        break;
      }

      let message: Anthropic.Message;
      const ask = () => {
        const stream = client.messages.stream(request, { signal });
        stream.on("streamEvent", (event) => {
          if (
            event.type === "content_block_start" &&
            event.content_block.type === "tool_use" &&
            event.content_block.name !== SHOW_TOOL_NAME
          ) {
            emit({ type: "working", tool: event.content_block.name });
          }
        });
        return stream.finalMessage();
      };
      try {
        try {
          message = await ask();
        } catch (error) {
          // Reasoning written under an earlier prompt or tool list is refused after a release; asked once more without it.
          const bare = error instanceof Anthropic.BadRequestError ? withoutThinking(messages) : null;
          if (!bare?.changed) throw error;
          messages.splice(0, messages.length, ...bare.messages);
          message = await ask();
        }
      } catch (error) {
        // The provider refused the call before answering: nothing was billed. A broken stream may have been, and stays
        // reserved until the finish counts it.
        if (error instanceof Anthropic.APIError && typeof error.status === "number") {
          // A 400 is ours — a conversation the provider will refuse on every try — not the provider being busy.
          console.error(`assistant: the provider refused the call, ${error.status}: ${error.message}`);
          await assistantTurns.settle(start.turnId, {
            model,
            usage: { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
            answer: null,
          });
          end("unavailable", "FAILED");
          break;
        }
        throw error;
      }

      // An empty answer (a refusal) is not kept: the API refuses an empty message in the history.
      const kept = message.content.length > 0;
      await assistantTurns.settle(start.turnId, {
        model,
        usage: usageOf(message.usage),
        answer: kept ? { role: "assistant", content: message.content } : null,
      });
      if (kept) messages.push({ role: "assistant", content: message.content as MessageParam["content"] });

      // A refusal's content is not an answer; it is read before anything else.
      if (message.stop_reason === "refusal") {
        end("refusal", "DONE");
        unstored = [...unstored, ...unanswered(message.content, "The answer was refused.")];
        break;
      }
      // A tool call cut off mid-input is never run: its input may be a truncated half.
      if (message.stop_reason === "max_tokens" || message.stop_reason === "model_context_window_exceeded") {
        // What was written before the cut is kept, with the line that says it was cut.
        const written = textOf(message.content);
        if (written) emit({ type: "text", text: written });
        end("cutOff");
        unstored = [...unstored, ...unanswered(message.content, "Not run: the answer was cut off.")];
        break;
      }
      const calls = message.content.filter((b): b is ToolUseBlock => b.type === "tool_use");
      // Words written before reading more are the model thinking aloud, not the answer; only the last words are.
      const final = message.stop_reason !== "tool_use" || calls.every((c) => c.name === SHOW_TOOL_NAME);
      const said = textOf(message.content);
      if (final && said) {
        emit({ type: "text", text: said });
        spoke = true;
      }
      if (message.stop_reason !== "tool_use") break;
      const wantsLead = final && !spoke && !askedForLead;
      if (wantsLead) askedForLead = true;

      const results: ToolResultBlockParam[] = [];
      for (const call of calls) {
        const key = `${call.name}:${JSON.stringify(call.input)}`;
        if (seen.has(key)) {
          results.push({ type: "tool_result", tool_use_id: call.id, content: "Not run: the same call was made before in this answer.", is_error: true });
          end("repeated");
          continue;
        }
        seen.add(key);
        if (call.name === SHOW_TOOL_NAME) {
          let shown: DataBlock[] = [];
          try {
            shown = blocksFor(call.input as ShowInput, runs, blockContext);
          } catch {
            // A malformed pick shows nothing; the sentence still stands.
          }
          if (shown.length > 0) emit({ type: "blocks", blocks: shown });
          const partial = partialOf(call.input as ShowInput);
          if (partial) emit({ type: "partial", text: partial });
          results.push({
            type: "tool_result",
            tool_use_id: call.id,
            content: wantsLead ? "Shown. Now write the answer's one lead sentence, the key words in bold; it goes above the block." : "Shown.",
          });
          continue;
        }
        if (proposing.has(call.name) && proposals >= MAX_PROPOSALS) {
          results.push({ type: "tool_result", tool_use_id: call.id, content: `Not run: one answer may leave at most ${MAX_PROPOSALS} cards. Say what is left and stop.`, is_error: true });
          continue;
        }
        if (state.stop === "signedOut") {
          results.push({ type: "tool_result", tool_use_id: call.id, content: "Not run: the session ended.", is_error: true });
          continue;
        }
        try {
          const turn = {
            turnId: start.turnId,
            client,
            draftModel: start.models.draft,
            maxTokens: start.limits.maxTokens,
            question: input.question,
            personId: start.context.personId,
            files: (input.files ?? []).map((f) => attachedFile(f.name, f.text)),
            openTemplateId: openTemplateOf(input.askedOn),
            today: `${start.context.today} (${start.context.companyZone})`,
          };
          const value = await withTurn(turn, () =>
            withHealthData(start.context.sensitiveData, () => runOperation("panel", call.name, call.input), start.context.personId),
          );
          runs.push({ name: call.name, input: call.input, value });
          const agent = agentIn(value);
          if (agent) {
            proposals++;
            emit({ type: "agent", agent });
          }
          const form = formDraftOf(value);
          if (form) {
            proposals++;
            emit({ type: "formDraft", form });
          }
          const template = templateDraftOf(value);
          if (template) {
            proposals++;
            emit({ type: "templateDraft", template });
          }
          const hub = hubDraftOf(value);
          if (hub) {
            proposals++;
            emit({ type: "hubDraft", hub });
          }
          const document = documentDraftOf(value);
          if (document) {
            proposals++;
            emit({ type: "documentDraft", document });
          }
          const edit = templateEditOf(value);
          if (edit) emit({ type: "templateEdit", edit });
          const policy = policyDraftOf(value);
          if (policy) {
            proposals++;
            emit({ type: "policyDraft", policy });
          }
          const role = roleDraftOf(value);
          if (role) {
            proposals++;
            emit({ type: "roleDraft", role });
          }
          const proposal = proposalIn(value);
          if (proposal) {
            proposals++;
            const decision = (call.input as { decision?: unknown } | null)?.decision;
            emit({
              type: "proposal",
              proposal: { ...proposal, tool: call.name, ...(decision === "APPROVE" || decision === "REJECT" ? { decision } : {}) },
            });
          }
          results.push({
            type: "tool_result",
            tool_use_id: call.id,
            content: resultText(forModel(value), start.limits.toolResultChars),
            ...(isOperationError(value) ? { is_error: true } : {}),
          });
        } catch (error) {
          if (!(error instanceof UnauthorizedError)) throw error;
          results.push({ type: "tool_result", tool_use_id: call.id, content: "Not run: the session ended.", is_error: true });
          end("signedOut");
        }
      }
      const answer: StoredMessage = { role: "user", content: results };
      messages.push(answer as MessageParam);
      unstored = [answer];
      if (state.stop || (final && !wantsLead)) break;
    }
  } catch (error) {
    if (signal.aborted || (error instanceof Error && error.name === "AbortError") || error instanceof Anthropic.APIUserAbortError) {
      state.outcome = "STOPPED";
      state.stop = null;
    } else {
      state.outcome = "FAILED";
      emit({ type: "failed", requestId: error instanceof ApiError ? error.requestId : undefined });
    }
  }

  let title: string | null = null;
  if (start.newConversation && state.outcome !== "FAILED" && !signal.aborted) {
    title = await titleFor(client, start, input.question).catch(() => null);
  }
  try {
    await assistantTurns.finish(start.turnId, { outcome: state.outcome, title, append: unstored });
  } catch {
    // The sweeper ends a turn its tab left open; the answer the person saw stands.
  }
  if (state.stop) emit({ type: "stopped", reason: state.stop });
  if (state.outcome !== "FAILED") emit({ type: "done" });
};

/** Every tool call of a message the loop will not run gets its result, so the history stays one the API accepts. */
const unanswered = (content: ContentBlock[], why: string): StoredMessage[] => {
  const calls = content.filter((b): b is ToolUseBlock => b.type === "tool_use");
  if (calls.length === 0) return [];
  return [{ role: "user", content: calls.map((c) => ({ type: "tool_result", tool_use_id: c.id, content: why, is_error: true })) }];
};

/** A few words for the chats list, from the small model, reserved and settled like any call. */
const titleFor = async (client: Anthropic, start: TurnStart, question: string): Promise<string | null> => {
  const model = start.models.small;
  const messages: MessageParam[] = [
    {
      role: "user",
      content: `Write a title of at most six words for a chat that starts with the question below, in its language. Answer with the title only.\n\n<question>${question.slice(0, 1000)}</question>`,
    },
  ];
  await assistantTurns.reserve(start.turnId, { model, inputTokens: tokens(messages), outputTokens: 30, append: [] });
  const reply = await client.messages.create({ model, max_tokens: 30, messages });
  await assistantTurns.settle(start.turnId, { model, usage: usageOf(reply.usage), answer: null });
  const text = reply.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { text: string }).text)
    .join("")
    .replace(/["«»“”]/g, "")
    .trim();
  return text.length > 0 ? text.slice(0, 120) : null;
};
