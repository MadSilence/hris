/**
 * @jest-environment node
 */
import Anthropic from "@anthropic-ai/sdk";
import { failingOnSilence } from "./client";
import { meteredCall, streamed } from "./modelCall";

const reserve = jest.fn();
const settle = jest.fn();
jest.mock("./turns", () => ({
  assistantTurns: { reserve: (...a: unknown[]) => reserve(...a), settle: (...a: unknown[]) => settle(...a) },
}));

const request = { model: "m", max_tokens: 50, messages: [{ role: "user" as const, content: "hello" }] };
const reply = { content: [{ type: "text", text: "hi" }], usage: { input_tokens: 3, output_tokens: 2 } } as unknown as Anthropic.Message;

beforeEach(() => jest.clearAllMocks());

describe("a paid call to a model", () => {
  it("is reserved before it is sent and settled from what it used", async () => {
    const order: string[] = [];
    reserve.mockImplementation(async () => order.push("reserve"));
    settle.mockImplementation(async () => order.push("settle"));
    const kept = { role: "assistant" as const, content: "hi" };
    await meteredCall("t", request, async () => (order.push("send"), reply), { answer: () => kept, onReserved: () => order.push("reserved") });
    expect(order).toEqual(["reserve", "reserved", "send", "settle"]);
    expect(reserve).toHaveBeenCalledWith("t", expect.objectContaining({ model: "m", outputTokens: 50, append: [] }));
    expect(settle).toHaveBeenCalledWith("t", {
      model: "m",
      usage: { inputTokens: 3, outputTokens: 2, cacheReadTokens: 0, cacheWriteTokens: 0 },
      answer: kept,
    });
  });

  it("gives its reservation back when the provider refused it, and keeps it when the answer broke off", async () => {
    const refused = Anthropic.APIError.generate(529, { error: { message: "busy" } }, "busy", new Headers());
    await expect(meteredCall("t", request, () => Promise.reject(refused))).rejects.toBe(refused);
    expect(settle).toHaveBeenCalledWith("t", expect.objectContaining({ usage: expect.objectContaining({ outputTokens: 0 }), answer: null }));

    settle.mockClear();
    await expect(meteredCall("t", request, () => Promise.reject(new Error("broke")))).rejects.toThrow("broke");
    expect(settle).not.toHaveBeenCalled();
  });

  it("is not sent when the turn has nothing left", async () => {
    reserve.mockRejectedValueOnce(new Error("spent"));
    const send = jest.fn();
    await expect(meteredCall("t", request, send)).rejects.toThrow("spent");
    expect(send).not.toHaveBeenCalled();
  });
});

describe("a provider that goes quiet", () => {
  const start = 'event: message_start\ndata: {"type":"message_start","message":{"id":"m","type":"message","role":"assistant","content":[],"model":"m","stop_reason":null,"usage":{"input_tokens":1,"output_tokens":1}}}\n\n';
  const quietAfter = (text: string, onCancel: () => void) =>
    new Response(
      new ReadableStream<Uint8Array>({ start: (c) => c.enqueue(new TextEncoder().encode(text)), cancel: onCancel }),
      { headers: { "content-type": "text/event-stream" } },
    );

  it("fails the answer half way instead of holding the person's turn, and hangs up", async () => {
    const hungUp = jest.fn();
    const client = new Anthropic({
      apiKey: "k", maxRetries: 0, fetch: failingOnSilence((async () => quietAfter(start, hungUp)) as unknown as typeof fetch, 30),
    });
    const failed = await streamed(client)(request).catch((e: Error) => e);
    expect(failed).toBeInstanceOf(Error);
    // An abort would be read as the person's own Stop.
    expect((failed as Error).name).not.toBe("AbortError");
    expect(failed).not.toBeInstanceOf(Anthropic.APIUserAbortError);
    expect((failed as Error).message).toContain("stopped answering");
    expect(hungUp).toHaveBeenCalled();
  });

  it("does not cut a slow answer that keeps saying something", async () => {
    const slow = async () =>
      new Response(
        new ReadableStream<Uint8Array>({
          start: async (c) => {
            for (let i = 0; i < 5; i++) {
              await new Promise((r) => setTimeout(r, 25));
              c.enqueue(new TextEncoder().encode("."));
            }
            c.close();
          },
        }),
      );
    const response = await failingOnSilence(slow as unknown as typeof fetch, 60)("http://provider.invalid");
    expect(await response.text()).toBe(".....");
  });
});
