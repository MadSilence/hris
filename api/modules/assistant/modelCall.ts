import Anthropic from "@anthropic-ai/sdk";
import type { MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/messages";
import { assistantTurns, type ModelUsage, type StoredMessage } from "./turns";

/** Java's budget is held on an estimate and settled on what the provider counted. */
const tokens = (value: unknown): number => Math.ceil(JSON.stringify(value ?? "").length / 4);

const usageOf = (u: Anthropic.Usage): ModelUsage => ({
  inputTokens: u.input_tokens,
  outputTokens: u.output_tokens,
  cacheReadTokens: u.cache_read_input_tokens ?? 0,
  cacheWriteTokens: u.cache_creation_input_tokens ?? 0,
});

const NOTHING: ModelUsage = { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 };

/** The provider answered with a refusal of the call itself, before writing anything. */
export const refusedByProvider = (error: unknown): error is InstanceType<typeof Anthropic.APIError> =>
  error instanceof Anthropic.APIError && typeof error.status === "number";

type Kept = {
  /** Messages stored with the reservation. */
  append?: StoredMessage[];
  /** The reservation stands and `append` is stored; what follows may still fail. */
  onReserved?: () => void;
  /** What of the reply goes into the conversation; nothing for a drafting call. */
  answer?: (reply: Anthropic.Message) => StoredMessage | null;
};

/**
 * One call to a model, paid for by its turn: reserved before it is sent, settled from what it used. A call the provider
 * refused cost nothing and gives its reservation back; one that broke off may have been billed, so it stays reserved
 * until the turn's end counts it.
 */
export const meteredCall = async (
  turnId: string,
  request: MessageCreateParamsBase,
  send: (request: MessageCreateParamsBase) => Promise<Anthropic.Message>,
  { append = [], onReserved, answer }: Kept = {},
): Promise<Anthropic.Message> => {
  const model = request.model;
  await assistantTurns.reserve(turnId, {
    model,
    inputTokens: tokens(request.messages) + tokens(request.system) + tokens(request.tools),
    outputTokens: request.max_tokens,
    append,
  });
  onReserved?.();
  let reply: Anthropic.Message;
  try {
    reply = await send(request);
  } catch (error) {
    if (refusedByProvider(error)) await assistantTurns.settle(turnId, { model, usage: NOTHING, answer: null });
    throw error;
  }
  await assistantTurns.settle(turnId, { model, usage: usageOf(reply.usage), answer: answer?.(reply) ?? null });
  return reply;
};

/** A whole reply read as a stream: a long draft is output all the while, so silence means the provider is gone. */
export const streamed = (client: Anthropic) => (request: MessageCreateParamsBase): Promise<Anthropic.Message> =>
  client.messages.stream(request).finalMessage();
