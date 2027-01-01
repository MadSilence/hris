"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTopDialog } from "@/components/desact/beside-dialogs";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import type { AttachedFile, ChatContext, ChatOrigin, SelectionNoun } from "@/models/assistant";
import { type ChatState, type ChatStore } from "../store/chatStore";
import { chatStoreFor } from "../store/chatStoreFor";
import { isChatScreen, originOf } from "./pageContext";

/** What a page tells noddo about itself beyond its address — the list's count, the open record's name. */
export type PageFacts = { count?: number | null; name?: string | null; templateId?: string | null };

type Selection = { origin: ChatOrigin; count: number; noun: SelectionNoun; ids?: string[] };

/** A question waiting to be asked, and who asks it: the panel, or the Chat screen it was handed to. */
type Pending = { text: string; files?: AttachedFile[]; context?: ChatContext | null; for: "panel" | "chat" };

type AssistantValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** Opens the panel; with text, a new chat that asks it at once. */
  ask: (text?: string, files?: AttachedFile[]) => void;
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
  /** A refusal shown in the page's place counts itself in and out: while one shows, noddo speaks as on Home. */
  withholdPage: () => () => void;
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
  const { userId, impersonating } = useCurrentUser();
  // Acting as somebody never reads their chats: the server refuses it, and nothing here asks.
  const store = React.useMemo(() => (userId && !impersonating ? chatStoreFor(userId) : null), [userId, impersonating]);
  React.useEffect(() => {
    if (!store) return;
    const leave = () => store.flush();
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, [store]);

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
    (text?: string, files: AttachedFile[] = []) => {
      if (text?.trim() || files.length > 0) {
        setActiveChatId(null);
        pendingRef.current = { text: text ?? "", files, for: "panel" };
        setPending(pendingRef.current);
      }
      setOpen(true);
    },
    [setOpen],
  );

  // A page the reader may not open is no page to ask about: its address names it, but nothing of it shows.
  const [withheld, setWithheld] = React.useState(0);
  const withholdPage = React.useCallback(() => {
    setWithheld((n) => n + 1);
    return () => setWithheld((n) => n - 1);
  }, []);
  const origin: ChatOrigin = withheld > 0 ? "home" : originOf(pathname);

  const askInChat = React.useCallback(
    (text: string, files: AttachedFile[] = []) => {
      const handed: Pending = { text, files, context: { kind: "page", origin, page: origin }, for: "chat" };
      pendingRef.current = handed;
      setPending(handed);
      router.push("/chat");
    },
    [origin, router],
  );

  const [facts, setPageFacts] = React.useState<PageFacts | null>(null);
  const [selection, setSelection] = React.useState<Selection | null>(null);
  const [dismissed, setDismissed] = React.useState(false);

  // A new page starts with its own chip, and with no facts until it reports them.
  React.useEffect(() => {
    setPageFacts(null);
    setSelection(null);
    setDismissed(false);
  }, [pathname]);
  // A dialog is where the person is now: the chip names it until it closes.
  const dialog = useTopDialog();
  const [dialogName, setDialogName] = React.useState<string | null>(null);
  React.useEffect(() => {
    setDialogName(dialog?.querySelector("[data-slot$='dialog-title']")?.textContent?.trim() || null);
  }, [dialog]);
  React.useEffect(() => setDismissed(false), [selection, dialogName]);

  const context: ChatContext | null = React.useMemo(() => {
    if (dismissed) return null;
    if (withheld > 0) return { kind: "page", origin, page: origin, count: null };
    if (dialogName) return { kind: "named", origin, name: dialogName };
    if (selection) {
      return { kind: "selection", origin: selection.origin, count: selection.count, noun: selection.noun, ids: selection.ids };
    }
    if (facts?.name) return { kind: "named", origin, name: facts.name, ...(facts.templateId ? { templateId: facts.templateId } : {}) };
    return { kind: "page", origin, page: origin, count: facts?.count ?? null };
  }, [dismissed, withheld, dialogName, selection, facts, origin]);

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
    withholdPage,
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
  withholdPage: () => () => undefined,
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
  const templateId = facts?.templateId ?? null;
  React.useEffect(() => {
    setPageFacts(count === null && name === null ? null : { count, name, templateId });
  }, [count, name, templateId, setPageFacts]);
};

/** Says the page in view is withheld from the reader, for as long as the caller is shown. */
export const useWithheldPage = () => {
  const { withholdPage } = useAssistant();
  React.useEffect(() => withholdPage(), [withholdPage]);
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
export const useAskAboutSelection = (noun: SelectionNoun, count: number, ids?: string[]) => {
  const { setSelection, origin, setOpen } = useAssistant();
  const asked = React.useRef(false);
  // The ids travel with the question so noddo can look the rows up; a selection of "all matching" has none to send.
  const key = ids?.join(",") ?? "";
  const picked = React.useMemo(() => (key ? key.split(",") : undefined), [key]);
  React.useEffect(() => {
    if (!asked.current) return;
    if (count > 0) setSelection({ origin, count, noun, ids: picked });
    else {
      asked.current = false;
      setSelection(null);
    }
  }, [count, noun, origin, picked, setSelection]);
  return React.useCallback(() => {
    asked.current = true;
    setSelection({ origin, count, noun, ids: picked });
    setOpen(true);
  }, [count, noun, origin, picked, setOpen, setSelection]);
};
