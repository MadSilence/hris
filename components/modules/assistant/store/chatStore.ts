import type { AnswerBlock, Chat, ChatFolder, ChatMessage, ChatOrigin } from "../model/types";

/**
 * The person's chats with noddo, kept in this browser until the assistant's own tables exist on the server. One
 * store per signed-in person (`chatStoreFor`), so a shared browser never shows one person's chats to another; every
 * change is written through at once and announced to the screens reading it.
 */
export type ChatState = { chats: Chat[]; folders: ChatFolder[] };

const EMPTY: ChatState = { chats: [], folders: [] };
const KEY_PREFIX = "noddo.chats.";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const now = () => new Date().toISOString();

/** A chat's name from the first thing said: one line, at most 80 characters. */
export const titleFrom = (text: string) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > 80 ? `${line.slice(0, 79).trimEnd()}…` : line;
};

const read = (key: string): ChatState => {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<ChatState>;
    return { chats: Array.isArray(parsed.chats) ? parsed.chats : [], folders: Array.isArray(parsed.folders) ? parsed.folders : [] };
  } catch {
    // A store this code cannot read is started again rather than breaking the panel.
    return EMPTY;
  }
};

export type ChatStore = ReturnType<typeof createChatStore>;

/** A message before the store gives it an id and a time; one shape per role. */
export type NewChatMessage = ChatMessage extends infer M ? (M extends ChatMessage ? Omit<M, "id" | "at"> & { id?: string } : never) : never;

export const createChatStore = (key: string) => {
  let state: ChatState = read(key);
  const listeners = new Set<() => void>();

  const commit = (next: ChatState) => {
    state = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // A full or blocked storage keeps the chats for this visit only.
    }
    listeners.forEach((listener) => listener());
  };

  const updateChat = (id: string, change: (chat: Chat) => Chat) =>
    commit({ ...state, chats: state.chats.map((chat) => (chat.id === id ? change(chat) : chat)) });

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getState: () => state,

    create: (origin: ChatOrigin, title = ""): Chat => {
      const at = now();
      const chat: Chat = { id: newId(), title, origin, createdAt: at, updatedAt: at, pinned: false, folderId: null, messages: [] };
      commit({ ...state, chats: [chat, ...state.chats] });
      return chat;
    },

    append: (chatId: string, message: NewChatMessage): ChatMessage => {
      const full = { ...message, id: message.id ?? newId(), at: now() } as ChatMessage;
      updateChat(chatId, (chat) => ({
        ...chat,
        title: chat.title || (full.role === "me" ? titleFrom(full.text) : chat.title),
        updatedAt: full.at,
        messages: [...chat.messages, full],
      }));
      return full;
    },

    /** Rewrites one block of an answer in place — a draft sent, an agent turned on. */
    updateBlock: (chatId: string, messageId: string, blockIndex: number, change: (block: AnswerBlock) => AnswerBlock) =>
      updateChat(chatId, (chat) => ({
        ...chat,
        messages: chat.messages.map((message) =>
          message.id === messageId && message.role === "noddo"
            ? { ...message, blocks: message.blocks.map((block, i) => (i === blockIndex ? change(block) : block)) }
            : message,
        ),
      })),

    /** Takes an answer away so Try again can ask once more. */
    removeMessage: (chatId: string, messageId: string) =>
      updateChat(chatId, (chat) => ({ ...chat, messages: chat.messages.filter((message) => message.id !== messageId) })),

    rename: (chatId: string, title: string) => {
      const clean = title.replace(/\s+/g, " ").trim();
      if (clean) updateChat(chatId, (chat) => ({ ...chat, title: clean }));
    },
    /** Ties the chat to the conversation the server keeps for the model. */
    link: (chatId: string, serverId: string) => updateChat(chatId, (chat) => ({ ...chat, serverId })),
    setPinned: (chatId: string, pinned: boolean) => updateChat(chatId, (chat) => ({ ...chat, pinned })),
    moveToFolder: (chatId: string, folderId: string | null) => updateChat(chatId, (chat) => ({ ...chat, folderId })),
    remove: (chatId: string) => commit({ ...state, chats: state.chats.filter((chat) => chat.id !== chatId) }),

    createFolder: (name: string): ChatFolder => {
      const folder = { id: newId(), name: name.trim() };
      commit({ ...state, folders: [...state.folders, folder] });
      return folder;
    },
  };
};

const stores = new Map<string, ChatStore>();

/** The store of one person; the same object for every screen in this browser tab. */
export const chatStoreFor = (personId: string): ChatStore => {
  const key = `${KEY_PREFIX}${personId}`;
  let store = stores.get(key);
  if (!store) {
    store = createChatStore(key);
    stores.set(key, store);
  }
  return store;
};

/** Newest first, by the last thing said. */
export const byNewest = (a: Chat, b: Chat) => b.updatedAt.localeCompare(a.updatedAt);
