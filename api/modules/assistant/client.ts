import Anthropic from "@anthropic-ai/sdk";
import { stubFetch } from "./stub/stubFetch";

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
  // One retry: a second would hold the person's turn for a minute behind an outage.
  return new Anthropic({ apiKey, maxRetries: 1 });
};
