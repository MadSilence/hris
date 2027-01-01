"use client";

import * as React from "react";
import type { ChatMessage } from "@/models/assistant";
import { useChatState } from "./AssistantProvider";
import { useAssistant } from "@/components/providers/AssistantContext";

/** One line of the chat an editor was opened from, as the editor replays it above "Opened from Chat". */
export type EchoLine = { id: string; role: "me" | "noddo"; text: string };

const lineOf = (message: ChatMessage): EchoLine | null => {
  if (message.role === "me") return message.text.trim() ? { id: message.id, role: "me", text: message.text } : null;
  if (message.role !== "noddo") return null;
  const text = message.blocks.flatMap((b) => (b.kind === "text" ? [b.text] : [])).join("\n\n").trim();
  return text ? { id: message.id, role: "noddo", text } : null;
};

/**
 * An editor opened from a chat's draft card goes on with that chat: one conversation, seen the same in both windows.
 * `earlier` is the chat as it stood when the editor opened — later lines are the editor's own turns, already on screen;
 * `echo` writes a prompt asked in the editor and its answer into the chat, where the person finds them on return.
 */
export const useChatEcho = (conversationId: string | null | undefined) => {
  const { store } = useAssistant();
  const { chats } = useChatState();
  const chat = conversationId ? chats.find((c) => c.serverId === conversationId) : undefined;
  const [seen, setSeen] = React.useState<Set<string> | null>(null);

  React.useEffect(() => {
    if (chat && seen === null) setSeen(new Set(chat.messages.map((m) => m.id)));
  }, [chat, seen]);

  const earlier = React.useMemo(
    () => (chat && seen ? chat.messages.filter((m) => seen.has(m.id)).map(lineOf).filter((l): l is EchoLine => l !== null) : []),
    [chat, seen],
  );

  const chatId = chat?.id ?? null;
  const echo = React.useCallback(
    (prompt: string, answer: string | null) => {
      if (!store || !chatId) return;
      store.append(chatId, { role: "me", text: prompt });
      if (answer) store.append(chatId, { role: "noddo", question: prompt, blocks: [{ kind: "text", text: answer }] });
    },
    [store, chatId],
  );

  return React.useMemo(() => ({ earlier, echo }), [earlier, echo]);
};
