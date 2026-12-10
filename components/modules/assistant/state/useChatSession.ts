"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { AttachedFile, ChatContext, ChatOrigin } from "../model/types";
import { askNoddo, previewEnabled, type LiveWords, type PreviewWords } from "../seam/noddoAssistant";
import { useAssistant, useChatState } from "./AssistantProvider";

/** The preview's sample answers, from the catalogue; null outside development. */
const usePreviewWords = (): PreviewWords | null => {
  const t = useTranslations("assistant.preview");
  return React.useMemo(() => {
    if (!previewEnabled()) return null;
    return {
      working: t("working"),
      outAnswer: t("outAnswer"),
      people: [
        { name: t("people.one.name"), what: t("people.one.what"), dot: "ocean", when: t("people.one.when") },
        { name: t("people.two.name"), what: t("people.two.what"), dot: "ocean", when: t("people.two.when") },
        { name: t("people.three.name"), what: t("people.three.what"), dot: "plum", when: t("people.three.when") },
      ],
      openInCalendar: t("openInCalendar"),
      draftIntro: t("draftIntro"),
      draftTo: t("draftTo"),
      draftText: t("draftText"),
      noAccess: t("noAccess"),
      cannotDo: t("cannotDo"),
      cannotDoLink: t("cannotDoLink"),
      agentIntro: t("agentIntro"),
      agent: { name: t("agent.name"), watches: t("agent.watches"), tellsWhen: t("agent.tellsWhen") },
      agentChangedIntro: t("agentChangedIntro"),
      agentChangedWatches: t("agentChangedWatches"),
      changeIntro: t("changeIntro"),
      testRunIntro: t("testRunIntro"),
      testRun: t("testRun"),
      plain: t("plain"),
    };
  }, [t]);
};

/** The live answer's frame: what noddo is doing, and why it stopped early. */
const useLiveWords = (): LiveWords => {
  const t = useTranslations("assistant.live");
  return React.useMemo(
    () => ({ working: (topic) => t(`working.${topic}`), stopped: (why) => t(`stopped.${why}`) }),
    [t],
  );
};

/**
 * One conversation: send, stop, try again. The chat is created on the first question, with the tab it was asked on;
 * `onCreated` tells the caller its id. While noddo works, `working` is what it is doing now.
 */
export const useChatSession = (chatId: string | null, origin: ChatOrigin, onCreated: (id: string) => void) => {
  const { store } = useAssistant();
  const { chats } = useChatState();
  const chat = chats.find((c) => c.id === chatId) ?? null;
  const preview = usePreviewWords();
  const live = useLiveWords();
  const [working, setWorking] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const abort = React.useRef<AbortController | null>(null);

  // Leaving stops the answer. React's development remount runs this cleanup and the setup again at once, so the stop
  // waits a tick and is dropped if the hook came back: otherwise a question asked on mount loses its answer.
  const alive = React.useRef(true);
  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      const running = abort.current;
      setTimeout(() => {
        if (!alive.current) running?.abort();
      });
    };
  }, []);

  const run = React.useCallback(
    async (id: string, text: string, files: AttachedFile[], context: ChatContext | null) => {
      if (!store) return;
      const controller = new AbortController();
      abort.current = controller;
      setBusy(true);
      setWorking(null);
      const current = store.getState().chats.find((c) => c.id === id);
      const history = current?.messages ?? [];
      const input = { text, files, context, history, signal: controller.signal, conversationId: current?.serverId ?? null };
      try {
        for await (const event of askNoddo(input, preview, live)) {
          if (event.type === "working") setWorking(event.line);
          else if (event.type === "conversation") store.link(id, event.id);
          else store.append(id, { role: "noddo", blocks: event.blocks, question: text });
        }
      } catch (error) {
        // Stop keeps what was written; any other failure is the calm error line, the question kept.
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          store.append(id, { role: "noddo", blocks: [{ kind: "error" }], question: text });
        }
      } finally {
        if (abort.current === controller) abort.current = null;
        setBusy(false);
        setWorking(null);
      }
    },
    [store, preview, live],
  );

  const send = React.useCallback(
    (text: string, files: AttachedFile[], context: ChatContext | null, startedOn?: ChatOrigin) => {
      if (!store || busy || (!text.trim() && files.length === 0)) return;
      let id = chatId;
      if (!id || !store.getState().chats.some((c) => c.id === id)) {
        id = store.create(startedOn ?? origin).id;
        onCreated(id);
      }
      store.append(id, { role: "me", text: text.trim(), files: files.length > 0 ? files : undefined });
      void run(id, text.trim(), files, context);
    },
    [store, busy, chatId, origin, onCreated, run],
  );

  const stop = React.useCallback(() => abort.current?.abort(), []);

  /** Asks the same question again, in place of the answer it had. */
  const retry = React.useCallback(
    (messageId: string, context: ChatContext | null) => {
      if (!store || !chat || busy) return;
      const message = chat.messages.find((m) => m.id === messageId);
      if (!message || message.role !== "noddo") return;
      store.removeMessage(chat.id, messageId);
      void run(chat.id, message.question, [], context);
    },
    [store, chat, busy, run],
  );

  return { chat, send, stop, retry, busy, working };
};
