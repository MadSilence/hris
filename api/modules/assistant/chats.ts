import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";

/** A chat as Java keeps it for the Chat screen; its messages are the screen's own shape, which Java never reads. */
export type ServerChat = {
  id: string;
  title: string;
  origin: string;
  pinned: boolean;
  folderId: string | null;
  conversationId: string | null;
  messages: unknown[];
  createdAt: string;
  updatedAt: string;
};

export type ServerChatFolder = { id: string; name: string };

export type ServerChatState = { chats: ServerChat[]; folders: ServerChatFolder[] };

export type SaveChat = Omit<ServerChat, "id">;

/** The person's chats and folders; the browser names the ids, so a chat is saved before the server has seen it. */
export const assistantChats = {
  state: () => hrisApiClient.get<ServerChatState>("/assistant/chats"),
  save: (id: string, chat: SaveChat) => hrisApiClient.put<void, SaveChat>(`/assistant/chats/${encodeURIComponent(id)}`, chat),
  remove: (id: string) => hrisApiClient.delete<void>(`/assistant/chats/${encodeURIComponent(id)}`),
  saveFolder: (id: string, name: string) =>
    hrisApiClient.put<void, { name: string }>(`/assistant/chat-folders/${encodeURIComponent(id)}`, { name }),
  /** The folder only: its chats move out of it. */
  removeFolder: (id: string) => hrisApiClient.delete<void>(`/assistant/chat-folders/${encodeURIComponent(id)}`),
};
