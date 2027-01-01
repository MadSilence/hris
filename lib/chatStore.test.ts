import { createChatStore, LEGACY_KEY_PREFIX, SAVE_DELAY_MS, type ChatRemote, type ChatState } from "./chatStore";
import type { Chat, ChatFolder } from "@/models/assistant";

const UUID_A = "0b6f2a1e-1c2d-4e5f-8a9b-0c1d2e3f4a5b";

const chatOf = (id: string, over: Partial<Chat> = {}): Chat => ({
  id,
  title: "t",
  origin: "home",
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
  pinned: false,
  folderId: null,
  messages: [],
  ...over,
});

const fakeRemote = (server: ChatState = { chats: [], folders: [] }) => {
  const calls: string[] = [];
  const remote: ChatRemote = {
    load: jest.fn(async () => server),
    save: jest.fn(async (chat: Chat) => {
      calls.push(`save ${chat.id} ${chat.folderId ?? "-"}`);
      return true;
    }),
    remove: jest.fn(async (id: string) => {
      calls.push(`remove ${id}`);
      return true;
    }),
    // Slower than a chat's save delay, as a real round trip can be.
    saveFolder: jest.fn(
      (folder: ChatFolder) =>
        new Promise<boolean>((resolve) =>
          setTimeout(() => {
            calls.push(`folder ${folder.id}`);
            resolve(true);
          }, SAVE_DELAY_MS * 3),
        ),
    ),
    removeFolder: jest.fn(async (id: string) => {
      calls.push(`drop folder ${id}`);
      return true;
    }),
  };
  return { remote, calls };
};

const settle = async () => {
  await jest.advanceTimersByTimeAsync(SAVE_DELAY_MS * 5);
};

describe("the chat store", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    window.localStorage.clear();
  });
  afterEach(() => jest.useRealTimers());

  it("shows the server's chats, uploads what this browser kept before once, and forgets it here", async () => {
    const key = `${LEGACY_KEY_PREFIX}p1`;
    window.localStorage.setItem(
      key,
      JSON.stringify({ chats: [chatOf("old-id", { folderId: "f-old" }), chatOf(UUID_A)], folders: [{ id: "f-old", name: "Sales" }] }),
    );
    const { remote, calls } = fakeRemote({ chats: [chatOf(UUID_A, { title: "from the server" })], folders: [] });
    const store = createChatStore(remote, key);
    await store.load();
    await settle();

    const { chats, folders } = store.getState();
    expect(chats).toHaveLength(2);
    expect(chats.find((c) => c.id === UUID_A)?.title).toBe("from the server");
    const moved = chats.find((c) => c.id !== UUID_A)!;
    expect(moved.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(moved.folderId).toBe(folders[0].id);
    expect(calls).toEqual([`folder ${folders[0].id}`, `save ${moved.id} ${folders[0].id}`]);
    expect(window.localStorage.getItem(key)).toBeNull();
  });

  it("saves a chat once a streamed answer stops changing it, not on every change", async () => {
    const { remote } = fakeRemote();
    const store = createChatStore(remote);
    await store.load();
    const chat = store.create("home");
    for (let i = 0; i < 5; i++) store.append(chat.id, { role: "me", text: `q${i}` });
    expect(remote.save).not.toHaveBeenCalled();
    await settle();
    expect(remote.save).toHaveBeenCalledTimes(1);
    expect((remote.save as jest.Mock).mock.calls[0][0].messages).toHaveLength(5);
  });

  it("saves a new folder before a chat filed in it, and deletes a chat on the server too", async () => {
    const { remote, calls } = fakeRemote();
    const store = createChatStore(remote);
    await store.load();
    const chat = store.create("home");
    const folder = store.createFolder("Sales");
    store.moveToFolder(chat.id, folder.id);
    await settle();
    expect(calls).toEqual([`folder ${folder.id}`, `save ${chat.id} ${folder.id}`]);

    store.remove(chat.id);
    await settle();
    expect(calls.at(-1)).toBe(`remove ${chat.id}`);
    expect(store.getState().chats).toEqual([]);
  });

  it("deletes a folder without its chats, and Undo files them in it again after the folder is back", async () => {
    const { remote, calls } = fakeRemote();
    const store = createChatStore(remote);
    await store.load();
    const chat = store.create("home");
    const folder = store.createFolder("Sales");
    store.moveToFolder(chat.id, folder.id);
    await settle();
    calls.length = 0;

    const removed = store.removeFolder(folder.id)!;
    await settle();
    expect(store.getState().folders).toEqual([]);
    expect(store.getState().chats[0].folderId).toBeNull();
    expect(calls).toEqual([`drop folder ${folder.id}`]);

    store.restoreFolder(removed);
    await settle();
    expect(store.getState().folders).toEqual([folder]);
    expect(store.getState().chats[0].folderId).toBe(folder.id);
    expect(calls).toEqual([`drop folder ${folder.id}`, `folder ${folder.id}`, `save ${chat.id} ${folder.id}`]);
  });

  it("tries a failed save again with the next change", async () => {
    const { remote } = fakeRemote();
    (remote.save as jest.Mock).mockResolvedValueOnce(false);
    const store = createChatStore(remote);
    await store.load();
    const first = store.create("home");
    await settle();
    expect(remote.save).toHaveBeenCalledTimes(1);
    store.create("people");
    await settle();
    expect((remote.save as jest.Mock).mock.calls.map((c) => c[0].id)).toEqual(expect.arrayContaining([first.id]));
    expect(remote.save).toHaveBeenCalledTimes(3);
  });
});
