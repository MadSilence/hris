import type Anthropic from "@anthropic-ai/sdk";
import type { MessageParam } from "@anthropic-ai/sdk/resources/messages";
import { ApiError, BackendUnavailableError, ServerError, UnauthorizedError } from "@/components/clients/exceptions";
import { meteredCall, streamed } from "./modelCall";

/** One drafting call's budget and model. today is the company's date: without it "next month" is the model's guess. */
export type DraftCall = { client: Anthropic; turnId: string; model: string; maxTokens: number; today?: string };

/** What the catalogue may weigh in the prompt: a large company's fields are cut, not the request. */
export const CATALOGUE_CHARS = 40_000;

/**
 * The instructions as a cached block: they carry the whole catalogue and are the same on every prompt, and what is not
 * read from the cache counts toward the conversation's cap — three uncached drafts fill it.
 */
export const cachedSystem = (text: string) => [{ type: "text" as const, text, cache_control: { type: "ephemeral" as const } }];

export const todayLine = (today: string | undefined): string => (today ? `Today is ${today}.\n\n` : "");

/** What the drafting model says beside the thing it drafted. */
export type DraftWords = { outcome: "draft" | "cantDo"; name: string; message: string };

const schemaWith = (field: string) => ({
  type: "object",
  properties: {
    outcome: { type: "string", enum: ["draft", "cantDo"] },
    name: { type: "string" },
    message: { type: "string" },
    [field]: { type: "string" },
  },
  required: ["outcome", "name", "message", field],
  additionalProperties: false,
});

/** The draft as it would be handed on, or null when it cannot be; `repair` is what the model is told to fix. */
export type Checked<D> = { draft: D | null; repair: string | null };

/**
 * Whether the server read the request and said no: only that is the model's to repair. An ended session, an outage or
 * a fault of the server is nobody's mistake in the draft, and a second paid call would mend nothing.
 */
export const isRefusal = (error: unknown): boolean =>
  error instanceof ApiError &&
  !(error instanceof UnauthorizedError || error instanceof BackendUnavailableError || error instanceof ServerError);

const read = <A>(message: Anthropic.Message, field: string, parse: (value: unknown) => A | null): { words: DraftWords; body: A } | null => {
  try {
    const answer = JSON.parse(message.content.map((b) => (b.type === "text" ? b.text : "")).join("")) as DraftWords & Record<string, unknown>;
    const written = answer[field];
    const body = typeof written === "string" ? parse(JSON.parse(written) as unknown) : null;
    return body === null ? null : { words: { outcome: answer.outcome, name: answer.name, message: answer.message }, body };
  } catch {
    return null;
  }
};

/**
 * Drafts one thing from the person's words: a call to the drafting model, its answer checked by the server the way the
 * editor would check it, and sent back once for repair. Each call is reserved on the turn. Null when nothing the
 * editor could open came of it; why goes to the log, never the request.
 */
export const draftWithRepair = async <A, D>({
  what,
  call,
  system,
  first,
  field,
  parse,
  check,
}: {
  /** For the log: which draft gave up. */
  what: string;
  call: DraftCall;
  system: string;
  /** The first message, the request in it. */
  first: string;
  /** The answer's field that holds the drafted thing, as JSON text. */
  field: string;
  parse: (value: unknown) => A | null;
  check: (body: A, words: DraftWords) => Promise<Checked<D>>;
}): Promise<D | null> => {
  const gaveUp = (why: string, draft: D | null): D | null => {
    console.warn(`${what} drafting gave up: ${why}`);
    return draft;
  };
  const messages: MessageParam[] = [{ role: "user", content: `${todayLine(call.today)}${first}` }];
  let draft: D | null = null;
  for (let attempt = 0; ; attempt++) {
    const reply = await meteredCall(call.turnId, {
      model: call.model,
      max_tokens: call.maxTokens,
      system: cachedSystem(system),
      messages,
      output_config: { format: { type: "json_schema", schema: schemaWith(field) } },
    }, streamed(call.client));
    if (reply.stop_reason === "refusal") return gaveUp("the model refused", null);
    // Any other stop leaves an answer the schema does not vouch for, even when it parses.
    const answer = reply.stop_reason === "end_turn" ? read(reply, field, parse) : null;
    if (!answer) return gaveUp(`an answer it could not read (stop: ${reply.stop_reason}, attempt ${attempt + 1})`, draft);
    const checked = await check(answer.body, answer.words);
    draft = checked.draft;
    if (checked.repair === null) return draft;
    if (attempt === 1) return draft ?? gaveUp(`refused after the repair: ${checked.repair}`, null);
    messages.push(
      { role: "assistant", content: reply.content.flatMap((b) => (b.type === "text" ? [{ type: "text" as const, text: b.text }] : [])) },
      { role: "user", content: checked.repair },
    );
  }
};
