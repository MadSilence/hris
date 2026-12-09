"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import type { AttachedFile, ChatContext, ChatOrigin, SelectionNoun } from "../model/types";
import { chatStoreFor, type ChatState, type ChatStore } from "../store/chatStore";
import { isChatScreen, originOf } from "./pageContext";

/** What a page tells noddo about itself beyond its address — the list's count, the open record's name. */
export type PageFacts = { count?: number | null; name?: string | null };

type Selection = { origin: ChatOrigin; count: number; noun: SelectionNoun };

/** Something to send as soon as the panel shows a chat: "Draft with AI", a card's link on the Chat start. */
/** A question waiting to be asked, and who asks it: the panel, or the Chat screen it was handed to. */
type Pending = { text: string; files?: AttachedFile[]; context?: ChatContext | null; for: "panel" | "chat" };

type AssistantValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** Opens the panel; with text, a new chat that asks it at once. */
  ask: (text?: string) => void;
  /** Opens the Chat screen on a new chat that asks this at once — Home's box. */
  askInChat: (text: string, files?: AttachedFile[]) => void;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  pending: Pending | null;
  takePending: () => Pending | null;
  /** What the chip says now: the selection if there is one, else the page. */
  context: ChatContext | null;
  dismissContext: () => void;
  origin: ChatOrigin;
  setPageFacts: (facts: PageFacts | null) => void;
  setSelection: (selection: Selection | null) => void;
  /** The Chat screen is all AI: no tab, no panel. */
  onChatScreen: boolean;
  store: ChatStore | null;
  /** The signed-in person, whose chats and agents these are. */
  personId: string | null;
};

const AssistantContext = React.createContext<AssistantValue | null>(null);

const OPEN_KEY = "noddo.aiPanel.open";

export const AssistantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { userId } = useCurrentUser();
  const store = React.useMemo(() => (userId ? chatStoreFor(userId) : null), [userId]);

  // Open stays open across pages and a reload in this tab; a new tab starts closed.
  const [open, setOpenState] = React.useState(false);
  React.useEffect(() => {
    if (window.sessionStorage.getItem(OPEN_KEY) === "1") setOpenState(true);
  }, []);
  const setOpen = React.useCallback((next: boolean) => {
    setOpenState(next);
    try {
      window.sessionStorage.setItem(OPEN_KEY, next ? "1" : "0");
    } catch {
      // A blocked storage only forgets the panel on reload.
    }
  }, []);

  const [activeChatId, setActiveChatId] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<Pending | null>(null);
  const pendingRef = React.useRef<Pending | null>(null);
  const takePending = React.useCallback(() => {
    const taken = pendingRef.current;
    pendingRef.current = null;
    setPending(null);
    return taken;
  }, []);

  const ask = React.useCallback(
    (text?: string) => {
      if (text && text.trim()) {
        setActiveChatId(null);
        pendingRef.current = { text, for: "panel" };
        setPending(pendingRef.current);
      }
      setOpen(true);
    },
    [setOpen],
  );

  const askInChat = React.useCallback(
    (text: string, files: AttachedFile[] = []) => {
      const handed: Pending = { text, files, context: { kind: "page", origin: originOf(pathname), page: originOf(pathname) }, for: "chat" };
      pendingRef.current = handed;
      setPending(handed);
      router.push("/chat");
    },
    [pathname, router],
  );

  const origin = originOf(pathname);
  const [facts, setPageFacts] = React.useState<PageFacts | null>(null);
  const [selection, setSelection] = React.useState<Selection | null>(null);
  const [dismissed, setDismissed] = React.useState(false);

  // A new page starts with its own chip, and with no facts until it reports them.
  React.useEffect(() => {
    setPageFacts(null);
    setSelection(null);
    setDismissed(false);
  }, [pathname]);
  React.useEffect(() => setDismissed(false), [selection]);

  const context: ChatContext | null = React.useMemo(() => {
    if (dismissed) return null;
    if (selection) return { kind: "selection", origin: selection.origin, count: selection.count, noun: selection.noun };
    if (facts?.name) return { kind: "named", origin, name: facts.name };
    return { kind: "page", origin, page: origin, count: facts?.count ?? null };
  }, [dismissed, selection, facts, origin]);

  const onChatScreen = isChatScreen(pathname);

  const toggle = React.useCallback(() => setOpen(!open), [open, setOpen]);

  // ⌘J on a Mac, Ctrl+J elsewhere — from anywhere, a text field included; the browser's own use of the chord is
  // pre-empted only while the app is on screen, as with ⌘K.
  React.useEffect(() => {
    if (onChatScreen) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onChatScreen, open, setOpen]);

  const value: AssistantValue = {
    open: open && !onChatScreen,
    setOpen,
    toggle,
    ask,
    askInChat,
    activeChatId,
    setActiveChatId,
    pending,
    takePending,
    context,
    dismissContext: () => setDismissed(true),
    origin,
    setPageFacts,
    setSelection,
    onChatScreen,
    store,
    personId: userId ?? null,
  };
  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
};

/** The panel's state. Outside the app shell (a test, a public page) it is a closed panel that does nothing. */
export const useAssistant = (): AssistantValue => {
  const value = React.useContext(AssistantContext);
  return value ?? CLOSED;
};

const CLOSED: AssistantValue = {
  open: false,
  setOpen: () => undefined,
  toggle: () => undefined,
  ask: () => undefined,
  askInChat: () => undefined,
  activeChatId: null,
  setActiveChatId: () => undefined,
  pending: null,
  takePending: () => null,
  context: null,
  dismissContext: () => undefined,
  origin: "home",
  setPageFacts: () => undefined,
  setSelection: () => undefined,
  onChatScreen: false,
  store: null,
  personId: null,
};

/** A page reports what noddo should know of it: "About: People · 20". Cleared when the page goes. */
export const useAssistantPageFacts = (facts: PageFacts | null) => {
  const { setPageFacts } = useAssistant();
  const count = facts?.count ?? null;
  const name = facts?.name ?? null;
  React.useEffect(() => {
    setPageFacts(count === null && name === null ? null : { count, name });
  }, [count, name, setPageFacts]);
};

/** The person's chats, kept current. */
export const useChatState = (): ChatState => {
  const { store } = useAssistant();
  return React.useSyncExternalStore(
    store?.subscribe ?? noSubscribe,
    () => store?.getState() ?? EMPTY,
    () => EMPTY,
  );
};

const EMPTY: ChatState = { chats: [], folders: [] };
const noSubscribe = () => () => undefined;

/**
 * "Ask noddo" on a list's selection bar: opens the panel about exactly the selected rows. The chip follows the count
 * while the panel is about them, and goes back to the page when the selection is cleared.
 */
export const useAskAboutSelection = (noun: SelectionNoun, count: number) => {
  const { setSelection, origin, setOpen } = useAssistant();
  const asked = React.useRef(false);
  React.useEffect(() => {
    if (!asked.current) return;
    if (count > 0) setSelection({ origin, count, noun });
    else {
      asked.current = false;
      setSelection(null);
    }
  }, [count, noun, origin, setSelection]);
  return React.useCallback(() => {
    asked.current = true;
    setSelection({ origin, count, noun });
    setOpen(true);
  }, [count, noun, origin, setOpen, setSelection]);
};
