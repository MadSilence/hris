import { internalApiClient } from "@/components/clients/apiClient";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { ServerChat, ServerChatState } from "@/api/modules/assistant/chats";
import { deleteChatAction, deleteChatFolderAction, saveChatAction, saveChatFolderAction } from "../actions";
import type { Chat, ChatMessage, ChatOrigin } from "@/models/assistant";
import { createChatStore, LEGACY_KEY_PREFIX, type ChatRemote, type ChatStore } from "@/lib/chatStore";

const fromServer = (chat: ServerChat): Chat => ({
  id: chat.id,
  title: chat.title,
  origin: chat.origin as ChatOrigin,
  createdAt: chat.createdAt,
  updatedAt: chat.updatedAt,
  pinned: chat.pinned,
  folderId: chat.folderId,
  messages: chat.messages as ChatMessage[],
  ...(chat.conversationId ? { serverId: chat.conversationId } : {}),
});

const saved = (result: { status: ActionStatus }) => result.status === ActionStatus.SUCCESS;

/** The chats on the server, through the chats route for reading and the actions for every change. */
export const serverRemote: ChatRemote = {
  load: async () => {
    const state = await internalApiClient.get<ServerChatState>("/assistant/chats");
    return { chats: state.chats.map(fromServer), folders: state.folders };
  },
  save: async (chat) =>
    saved(
      await saveChatAction(chat.id, {
        title: chat.title,
        origin: chat.origin,
        pinned: chat.pinned,
        folderId: chat.folderId,
        conversationId: chat.serverId ?? null,
        messages: chat.messages,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      }),
    ),
  remove: async (id) => saved(await deleteChatAction(id)),
  saveFolder: async (folder) => saved(await saveChatFolderAction(folder.id, folder.name)),
  removeFolder: async (id) => saved(await deleteChatFolderAction(id)),
};

const stores = new Map<string, ChatStore>();

/** The store of one person; the same object for every screen in this browser tab. */
export const chatStoreFor = (personId: string): ChatStore => {
  let store = stores.get(personId);
  if (!store) {
    store = createChatStore(serverRemote, `${LEGACY_KEY_PREFIX}${personId}`);
    stores.set(personId, store);
  }
  return store;
};
