/**
 * @jest-environment node
 */
import { replayable, withoutThinking } from "./history";
import type { StoredMessage } from "./turns";

const user = (text: string): StoredMessage => ({ role: "user", content: [{ type: "text", text }] });
const context: StoredMessage = { role: "system", content: "<context>…</context>" };
const answer: StoredMessage = { role: "assistant", content: [{ type: "text", text: "Done." }] };

describe("the history a turn replays", () => {
  it("keeps a turn's context before its answer", () => {
    const history = [user("a"), context, answer];
    expect(replayable(history)).toEqual(history);
  });

  it("drops a turn the provider never answered, its question with it, so the chat goes on", () => {
    const history = [user("a"), context, answer, user("b"), context, user("c"), context, user("d"), context, answer];
    expect(replayable(history)).toEqual([user("a"), context, answer, user("d"), context, answer]);
  });
});

describe("a history without its reasoning", () => {
  it("keeps the words and tool calls, drops the thinking, and says whether anything went", () => {
    const call = { type: "tool_use", id: "t1", name: "get_person", input: {} };
    const messages = [
      { role: "user", content: "Who is Ann?" },
      { role: "assistant", content: [{ type: "thinking", thinking: "", signature: "s" }, call] },
      { role: "assistant", content: [{ type: "redacted_thinking", data: "x" }] },
    ];

    const { messages: out, changed } = withoutThinking(messages);

    expect(changed).toBe(true);
    expect(out).toEqual([messages[0], { role: "assistant", content: [call] }]);
    expect(withoutThinking(out).changed).toBe(false);
  });
});
