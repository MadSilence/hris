import * as React from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { AskInput, TurnEvent } from "../seam/noddoAssistant";
import type { AttachedFile } from "@/models/assistant";
import { AssistantProvider } from "./AssistantProvider";
import { useAssistant } from "@/components/providers/AssistantContext";
import { useChatSession } from "./useChatSession";

const asked: AskInput[] = [];
let answer: (input: AskInput) => AsyncGenerator<TurnEvent>;
jest.mock("../seam/noddoAssistant", () => ({
  ...jest.requireActual("../seam/noddoAssistant"),
  askNoddo: (input: AskInput) => {
    asked.push(input);
    return answer(input);
  },
}));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => "/chat",
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "u-session-test" }),
}));

const FILE: AttachedFile = { name: "contract.txt", size: 5, type: "text/plain", text: "terms" };

const session = () =>
  renderHook(
    () => {
      const [chatId, setChatId] = React.useState<string | null>(null);
      return { ...useChatSession(chatId, "chat", setChatId), store: useAssistant().store };
    },
    { wrapper: AssistantProvider },
  );
const answers = (chat: ReturnType<typeof session>) =>
  chat.result.current.chat?.messages.flatMap((m) => (m.role === "noddo" ? [m] : [])) ?? [];

beforeEach(() => {
  asked.length = 0;
  answer = async function* () {
    yield { type: "answer", blocks: [{ kind: "text", text: "It says terms." }] };
  };
});

describe("a question in a chat", () => {
  it("is asked again with the file it had", async () => {
    const chat = session();
    act(() => chat.result.current.send("What does it say?", [FILE], null));
    await waitFor(() => expect(answers(chat)).toHaveLength(1));

    act(() => chat.result.current.retry(answers(chat)[0].id, null));
    await waitFor(() => expect(asked).toHaveLength(2));
    expect(asked[1].files).toEqual([FILE]);
    await waitFor(() => expect(chat.result.current.busy).toBe(false));
    // The saved chat holds the file's name alone.
    expect(JSON.stringify(chat.result.current.chat)).not.toContain('"terms"');
  });

  it("asks for the file again when its text is gone, and keeps the answer it had", async () => {
    const chat = session();
    act(() => chat.result.current.send("Hello", [], null));
    await waitFor(() => expect(answers(chat)).toHaveLength(1));
    const { store } = chat.result.current;
    const id = chat.result.current.chat?.id ?? "";
    act(() => {
      store?.append(id, { role: "me", text: "And this?", files: [{ name: "old.txt", size: 1, type: "text/plain" }] });
      store?.append(id, { role: "noddo", blocks: [{ kind: "text", text: "Old answer." }], question: "And this?" });
    });

    act(() => chat.result.current.retry(answers(chat)[1].id, null));
    expect(asked).toHaveLength(1);
    expect(answers(chat).map((m) => m.blocks)).toEqual([
      expect.anything(),
      [{ kind: "text", text: "Old answer." }],
      [{ kind: "unfinished", why: "fileGone" }],
    ]);
  });

  it("says it was stopped when the person stops it before anything came", async () => {
    answer = async function* ({ signal }) {
      await new Promise((_, reject) => signal.addEventListener("abort", () => reject(new DOMException("Stopped", "AbortError"))));
      yield { type: "answer", blocks: [] };
    };
    const chat = session();
    act(() => chat.result.current.send("Something long", [], null));
    await waitFor(() => expect(chat.result.current.busy).toBe(true));
    act(() => chat.result.current.stop());
    await waitFor(() => expect(answers(chat).at(-1)?.blocks).toEqual([{ kind: "unfinished", why: "stopped" }]));
  });
});
