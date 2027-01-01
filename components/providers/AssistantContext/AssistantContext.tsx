"use client";

import * as React from "react";
import type { ChatStore } from "@/lib/chatStore";
import type { AttachedFile, ChatContext, ChatOrigin, SelectionNoun } from "@/models/assistant";

/** What a page tells noddo about itself beyond its address — the list's count, the open record's name. */
export type PageFacts = { count?: number | null; name?: string | null; templateId?: string | null };

export type Selection = { origin: ChatOrigin; count: number; noun: SelectionNoun; ids?: string[] };

/** A question waiting to be asked, and who asks it: the panel, or the Chat screen it was handed to. */
export type Pending = { text: string; files?: AttachedFile[]; context?: ChatContext | null; for: "panel" | "chat" };

export type AssistantValue = {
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

export const AssistantContext = React.createContext<AssistantValue | null>(null);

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
