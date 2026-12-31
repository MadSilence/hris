import Anthropic from "@anthropic-ai/sdk";
import { stubFetch } from "./stub/stubFetch";

/** How long the provider may take to start answering; with the one retry, about a minute before the person is told. */
const START_MS = 30_000;
/** How long it may then say nothing. It sends a ping while it thinks, so silence is a dead connection. */
export const SILENCE_MS = 60_000;

export class ProviderSilentError extends Error {
  constructor() {
    super("The model's provider stopped answering");
    this.name = "ProviderSilentError";
  }
}

/** The SDK's own limit ends once the headers are in; this one fails a body that goes quiet half way. */
export const failingOnSilence =
  (send: typeof fetch, silenceMs = SILENCE_MS): typeof fetch =>
  async (input, init) => {
    const response = await send(input, init);
    if (!response.body) return response;
    const reader = response.body.getReader();
    const body = new ReadableStream<Uint8Array>({
      pull: async (controller) => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const silence = new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new ProviderSilentError()), silenceMs);
        });
        try {
          const { done, value } = await Promise.race([reader.read(), silence]);
          if (done) controller.close();
          else controller.enqueue(value);
        } catch (error) {
          controller.error(error);
          void reader.cancel(error).catch(() => undefined);
        } finally {
          clearTimeout(timer);
        }
      },
      cancel: (reason) => reader.cancel(reason),
    });
    return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
  };

/**
 * The model's client for one turn. Java decides the provider; the key is this server's alone and never reaches a
 * browser. The stub answers in-process through the same SDK, so nothing differs but the network.
 */
export const modelClient = (provider: "stub" | "anthropic", smallModel: string): Anthropic => {
  if (provider === "stub") {
    return new Anthropic({ apiKey: "stub", baseURL: "http://stub.invalid", fetch: stubFetch(smallModel), maxRetries: 0 });
  }
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set on the web server");
  // One retry: a second would hold the person's turn for minutes behind an outage.
  return new Anthropic({ apiKey, maxRetries: 1, timeout: START_MS, fetch: failingOnSilence(fetch) });
};
