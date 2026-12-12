import type { AnswerBlock, Chat, ChatFolder, ChatMessage, ChatOrigin } from "../model/types";

/**
 * The person's chats with noddo, kept on the server so every device shows the same ones. One store per signed-in
 * person (`chatStoreFor`), so a shared browser never shows one person's chats to another. A change shows at once and
 * is saved a moment later, a whole chat at a time; a save that fails is tried again with the next change.
 */
export type ChatState = { chats: Chat[]; folders: ChatFolder[] };

/** Where the chats are kept. The store never calls the network itself, so a test hands it a fake. */
export type ChatRemote = {
  load: () => Promise<ChatState>;
  save: (chat: Chat) => Promise<boolean>;
  remove: (chatId: string) => Promise<boolean>;
  saveFolder: (folder: ChatFolder) => Promise<boolean>;
  removeFolder: (folderId: string) => Promise<boolean>;
};

/** A deleted folder and the chats that were in it, enough to put both back. */
export type RemovedFolder = { folder: ChatFolder; chatIds: string[] };

const EMPTY: ChatState = { chats: [], folders: [] };

/** Where this browser kept the chats before the server did; read once, uploaded, then removed. */
export const LEGACY_KEY_PREFIX = "noddo.chats.";

/** How long a chat waits after its last change before it is saved: a streamed answer changes it many times. */
export const SAVE_DELAY_MS = 800;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The server keys a chat by a UUID the browser makes; an older browser without `randomUUID` gets a v4 by hand. */
export const newId = (): string => {
  const c: Crypto = globalThis.crypto;
  if (typeof c.randomUUID === "function") return c.randomUUID();
  const bytes = new Uint8Array(16);
  c.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

const now = () => new Date().toISOString();

/** A chat's name from the first thing said: one line, at most 80 characters. */
export const titleFrom = (text: string) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > 80 ? `${line.slice(0, 79).trimEnd()}…` : line;
};

/**
 * The chats this browser kept before the server did, with any id the server could not take replaced. Nothing that
 * cannot be read stops the panel.
 */
export const readLegacy = (key: string): ChatState | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ChatState>;
    const folderIds = new Map<string, string>();
    const folders = (Array.isArray(parsed.folders) ? parsed.folders : []).map((folder) => {
      const id = UUID.test(folder.id) ? folder.id : newId();
      folderIds.set(folder.id, id);
      return { ...folder, id };
    });
    const chats = (Array.isArray(parsed.chats) ? parsed.chats : []).map((chat) => ({
      ...chat,
      id: UUID.test(chat.id) ? chat.id : newId(),
      folderId: chat.folderId ? (folderIds.get(chat.folderId) ?? null) : null,
    }));
    return { chats, folders };
  } catch {
    return null;
  }
};

export type ChatStore = ReturnType<typeof createChatStore>;

/** A message before the store gives it an id and a time; one shape per role. */
export type NewChatMessage = ChatMessage extends infer M ? (M extends ChatMessage ? Omit<M, "id" | "at"> & { id?: string } : never) : never;

export const createChatStore = (remote: ChatRemote, legacyKey?: string) => {
  let state: ChatState = EMPTY;
  let loaded = false;
  let loading: Promise<void> | null = null;
  const listeners = new Set<() => void>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const dirty = new Set<string>();
  // A chat filed in a new folder is saved after the folder, or the server would drop the folder it does not know yet.
  let folders: Promise<unknown> = Promise.resolve();

  const announce = () => listeners.forEach((listener) => listener());

  const saveNow = async (chatId: string) => {
    timers.delete(chatId);
    const chat = state.chats.find((c) => c.id === chatId);
    if (!chat) return;
    await folders;
    dirty.delete(chatId);
    if (!(await remote.save(chat))) dirty.add(chatId);
  };

  const schedule = (chatId: string) => {
    dirty.add(chatId);
    const timer = timers.get(chatId);
    if (timer) clearTimeout(timer);
    timers.set(chatId, setTimeout(() => void saveNow(chatId), SAVE_DELAY_MS));
  };

  const commit = (next: ChatState, changed?: string) => {
    state = next;
    if (changed) schedule(changed);
    // What failed before rides with the next change.
    for (const id of dirty) if (id !== changed && !timers.has(id)) schedule(id);
    announce();
  };

  const updateChat = (id: string, change: (chat: Chat) => Chat) =>
    commit({ ...state, chats: state.chats.map((chat) => (chat.id === id ? change(chat) : chat)) }, id);

  const putFolder = (folder: ChatFolder) => {
    folders = folders.then(() => remote.saveFolder(folder));
  };

  /**
   * The server's chats, once; chats this browser kept before are uploaded the first time and then forgotten here. A
   * chat made before the answer came keeps its place.
   */
  const load = () => {
    if (loading) return loading;
    loading = (async () => {
      let server: ChatState;
      try {
        server = await remote.load();
      } catch {
        loading = null;
        return;
      }
      const legacy = legacyKey ? readLegacy(legacyKey) : null;
      const known = new Set(server.chats.map((c) => c.id));
      const knownFolders = new Set(server.folders.map((f) => f.id));
      const uploadFolders = (legacy?.folders ?? []).filter((f) => !knownFolders.has(f.id));
      const upload = (legacy?.chats ?? []).filter((c) => !known.has(c.id));
      const madeMeanwhile = state.chats.filter((c) => !known.has(c.id));
      state = {
        chats: [...madeMeanwhile, ...upload, ...server.chats],
        folders: [...server.folders, ...uploadFolders, ...state.folders.filter((f) => !knownFolders.has(f.id))],
      };
      loaded = true;
      uploadFolders.forEach(putFolder);
      upload.forEach((chat) => schedule(chat.id));
      if (legacy && legacyKey) {
        try {
          window.localStorage.removeItem(legacyKey);
        } catch {
          // A blocked storage is read again next time; the ids are the same, so nothing is uploaded twice.
        }
      }
      announce();
    })();
    return loading;
  };

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      if (!loaded) void load();
      return () => listeners.delete(listener);
    },
    getState: () => state,
    load,
    /** Saves what is waiting now: the tab is being left. */
    flush: () => {
      for (const [id, timer] of timers) {
        clearTimeout(timer);
        void saveNow(id);
      }
    },

    create: (origin: ChatOrigin, title = ""): Chat => {
      const at = now();
      const chat: Chat = { id: newId(), title, origin, createdAt: at, updatedAt: at, pinned: false, folderId: null, messages: [] };
      commit({ ...state, chats: [chat, ...state.chats] }, chat.id);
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
    /** The chat and the conversation the model read for it, on the server too. */
    remove: (chatId: string) => {
      const timer = timers.get(chatId);
      if (timer) clearTimeout(timer);
      timers.delete(chatId);
      dirty.delete(chatId);
      commit({ ...state, chats: state.chats.filter((chat) => chat.id !== chatId) });
      void remote.remove(chatId);
    },

    createFolder: (name: string): ChatFolder => {
      const folder = { id: newId(), name: name.trim() };
      commit({ ...state, folders: [...state.folders, folder] });
      putFolder(folder);
      return folder;
    },
    renameFolder: (folderId: string, name: string) => {
      const clean = name.replace(/\s+/g, " ").trim();
      if (!clean) return;
      commit({ ...state, folders: state.folders.map((folder) => (folder.id === folderId ? { ...folder, name: clean } : folder)) });
      putFolder({ id: folderId, name: clean });
    },
    /** The folder goes; its chats stay, out of any folder — the server frees them itself, so none is saved. */
    removeFolder: (folderId: string): RemovedFolder | null => {
      const folder = state.folders.find((f) => f.id === folderId);
      if (!folder) return null;
      const chatIds = state.chats.filter((c) => c.folderId === folderId).map((c) => c.id);
      commit({
        folders: state.folders.filter((f) => f.id !== folderId),
        chats: state.chats.map((chat) => (chat.folderId === folderId ? { ...chat, folderId: null } : chat)),
      });
      folders = folders.then(() => remote.removeFolder(folderId));
      return { folder, chatIds };
    },
    /** Undo: the folder under its own id, and its chats filed in it again — saved after the folder is back. */
    restoreFolder: ({ folder, chatIds }: RemovedFolder) => {
      const filed = new Set(chatIds);
      commit({
        folders: [...state.folders.filter((f) => f.id !== folder.id), folder],
        chats: state.chats.map((chat) => (filed.has(chat.id) ? { ...chat, folderId: folder.id } : chat)),
      });
      putFolder(folder);
      for (const id of chatIds) if (state.chats.some((c) => c.id === id)) schedule(id);
    },
  };
};

/** Newest first, by the last thing said. */
export const byNewest = (a: Chat, b: Chat) => b.updatedAt.localeCompare(a.updatedAt);
