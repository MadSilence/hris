import type { StoredMessage } from "./turns";

/**
 * The stored history as the provider will take it. A turn's context is stored as a system message after its question;
 * a turn that ended before the model answered leaves that message with no answer after it, and the provider refuses a
 * system message anywhere but before an answer or at the end — every later question in the chat would be refused. The
 * unanswered question goes with it: the person was told it failed, and the model would otherwise act on it later.
 */
export const replayable = (history: StoredMessage[]): StoredMessage[] =>
  history.filter((m, i) => {
    if (m.role === "system") return history[i + 1]?.role === "assistant";
    if (m.role === "user" && history[i + 1]?.role === "system") return history[i + 2]?.role === "assistant";
    return true;
  });

const isThinking = (block: unknown): boolean =>
  typeof block === "object" && block !== null && ["thinking", "redacted_thinking"].includes((block as { type?: string }).type ?? "");

/**
 * The messages without their reasoning, for one retry after the provider refused the history. Thinking is bound to the
 * prompt and the tool list it was written under; a release that changes either leaves every open chat refused until
 * the old reasoning is gone. The words and tool calls stay, so the conversation reads the same.
 */
export const withoutThinking = <M extends { role: string; content: unknown }>(messages: M[]): { messages: M[]; changed: boolean } => {
  let changed = false;
  const out = messages.flatMap((m) => {
    if (m.role !== "assistant" || !Array.isArray(m.content) || !m.content.some(isThinking)) return [m];
    changed = true;
    const content = m.content.filter((b) => !isThinking(b));
    return content.length ? [{ ...m, content }] : [];
  });
  return { messages: out, changed };
};
