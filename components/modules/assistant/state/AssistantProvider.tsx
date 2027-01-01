"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTopDialog } from "@/components/desact/beside-dialogs";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import type { AttachedFile, ChatContext, ChatOrigin } from "@/models/assistant";
import type { ChatState } from "@/lib/chatStore";
import { chatStoreFor } from "../store/chatStoreFor";
import { isChatScreen, originOf } from "./pageContext";
import { AssistantContext, type AssistantValue, type PageFacts, type Pending, type Selection, useAssistant } from "@/components/providers/AssistantContext";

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
