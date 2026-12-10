import type { Message, MessageCreateParams, RawMessageStreamEvent } from "@anthropic-ai/sdk/resources/messages";
import { playStub, type StubReply } from "./scenarios";

/**
 * The stub provider: a `fetch` the real SDK is given in place of the network, answering the Messages API's stream from
 * {@link playStub}. Every byte of the SDK's parsing, the loop and the budget runs as it will against the provider.
 * Nothing leaves the process.
 */

let sequence = 0;
const nextId = (prefix: string) => `${prefix}_stub${(++sequence).toString(36).padStart(6, "0")}`;

/** Roughly what a tokenizer would count, so the budget moves as it would. */
const tokens = (value: unknown): number => Math.ceil(JSON.stringify(value ?? "").length / 4);

/** The events of one reply, typed against the SDK so a change in its shapes fails the typecheck, not a walk. */
export const eventsOf = (reply: Extract<StubReply, { kind: "message" }>, body: MessageCreateParams): RawMessageStreamEvent[] => {
  const input = tokens(body.messages);
  const prefix = tokens(body.system) + tokens(body.tools);
  // The cached prefix is written on a conversation's first call and read after, as the provider bills it.
  const firstCall = body.messages.length <= 2;
  const usage = {
    input_tokens: input,
    output_tokens: 1,
    cache_creation_input_tokens: firstCall ? prefix : 0,
    cache_read_input_tokens: firstCall ? 0 : prefix,
    cache_creation: null,
    inference_geo: null,
    output_tokens_details: null,
    server_tool_use: null,
    service_tier: "standard" as const,
    speed: null,
  };
  const events: RawMessageStreamEvent[] = [
    {
      type: "message_start",
      message: {
        id: nextId("msg"),
        type: "message",
        role: "assistant",
        model: body.model,
        content: [],
        container: null,
        diagnostics: null,
        stop_reason: null,
        stop_details: null,
        stop_sequence: null,
        usage,
      },
    },
  ];
  reply.blocks.forEach((block, index) => {
    if (block.type === "text") {
      events.push({ type: "content_block_start", index, content_block: { type: "text", text: "", citations: null } });
      for (const piece of block.text.match(/[\s\S]{1,24}/g) ?? []) {
        events.push({ type: "content_block_delta", index, delta: { type: "text_delta", text: piece } });
      }
    } else {
      events.push({
        type: "content_block_start",
        index,
        content_block: { type: "tool_use", id: nextId("toolu"), name: block.name, input: {}, caller: { type: "direct" } },
      });
      const json = JSON.stringify(block.input);
      for (const piece of json.match(/[\s\S]{1,16}/g) ?? []) {
        events.push({ type: "content_block_delta", index, delta: { type: "input_json_delta", partial_json: piece } });
      }
    }
    events.push({ type: "content_block_stop", index });
  });
  events.push({
    type: "message_delta",
    delta: {
      container: null,
      stop_reason: reply.stopReason,
      stop_sequence: null,
      stop_details: reply.refusal ? { type: "refusal", category: null, explanation: null } : null,
    },
    usage: {
      input_tokens: null,
      cache_creation_input_tokens: null,
      cache_read_input_tokens: null,
      output_tokens: Math.max(1, tokens(reply.blocks)),
      output_tokens_details: null,
      server_tool_use: null,
    },
  });
  events.push({ type: "message_stop" });
  return events;
};

/** The same reply as one message, for a call that does not stream. */
const messageOf = (events: RawMessageStreamEvent[]): Message => {
  const start = events[0] as Extract<RawMessageStreamEvent, { type: "message_start" }>;
  const delta = events.find((e) => e.type === "message_delta") as Extract<RawMessageStreamEvent, { type: "message_delta" }>;
  const content: Message["content"] = [];
  const json: string[] = [];
  for (const e of events) {
    if (e.type === "content_block_start") {
      content[e.index] = { ...e.content_block } as Message["content"][number];
      json[e.index] = "";
    }
    if (e.type === "content_block_delta") {
      const block = content[e.index];
      if (e.delta.type === "text_delta" && block.type === "text") block.text += e.delta.text;
      if (e.delta.type === "input_json_delta") json[e.index] += e.delta.partial_json;
    }
  }
  content.forEach((block, i) => {
    if (block.type === "tool_use") block.input = JSON.parse(json[i] || "{}");
  });
  return {
    ...start.message,
    content,
    stop_reason: delta.delta.stop_reason,
    stop_details: delta.delta.stop_details,
    usage: { ...start.message.usage, output_tokens: delta.usage.output_tokens },
  };
};

const sse = (events: RawMessageStreamEvent[]): ReadableStream<Uint8Array> => {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const event of events) {
        controller.enqueue(encoder.encode(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`));
      }
      controller.close();
    },
  });
};

/** A `fetch` for the SDK's `fetch` option. Only the Messages endpoint is answered; anything else is a 404. */
export const stubFetch =
  (smallModel: string) =>
  async (url: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const path = new URL(typeof url === "string" ? url : url instanceof URL ? url.href : url.url).pathname;
    if (!path.endsWith("/v1/messages")) {
      return Response.json({ type: "error", error: { type: "not_found_error", message: path } }, { status: 404 });
    }
    const body = JSON.parse(String(init?.body ?? "{}")) as MessageCreateParams;
    const reply = playStub(body, smallModel);
    if (reply.kind === "error") {
      return Response.json(
        { type: "error", error: { type: reply.errorType, message: reply.message } },
        { status: reply.status, headers: { "request-id": nextId("req") } },
      );
    }
    const events = eventsOf(reply, body);
    if (body.stream !== true) return Response.json(messageOf(events), { headers: { "request-id": nextId("req") } });
    return new Response(sse(events), {
      status: 200,
      headers: { "content-type": "text/event-stream", "request-id": nextId("req") },
    });
  };
