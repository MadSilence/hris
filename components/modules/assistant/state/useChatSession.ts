"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { AttachedFile, ChatContext, ChatOrigin } from "@/models/assistant";
import { askNoddo, limitLiftsAt, previewEnabled, type LimitReached, type LiveWords, type PreviewWords } from "../seam/noddoAssistant";
import { offerTemplateEdit } from "./templateEdits";
import { filesOf, keepFiles } from "./questionFiles";
import { useChatState } from "./AssistantProvider";
import { useAssistant } from "@/components/providers/AssistantContext";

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
    () => ({
      working: (topic) => t(`working.${topic}`),
      done: (topic) => t(`done.${topic}`),
      stopped: (why) => t(`stopped.${why}`),
      unreadable: (name, why) => t(`unreadable.${why}`, { name }),
      aboutFiles: (names) => t("aboutFiles", { names }),
      agentIntro: t("agentIntro"),
      flowIntro: t("flowIntro"),
      formIntro: t("formIntro"),
      templateIntro: t("templateIntro"),
      hubIntro: t("hubIntro"),
      policyIntro: t("policyIntro"),
      roleIntro: t("roleIntro"),
      documentIntro: t("documentIntro"),
      templateChanged: (count) => t("templateChanged", { count }),
    }),
    [t],
  );
};

/** One thing noddo did or is doing for the answer: the current one nods, the done ones are ticked. */
export type WorkingStep = { line: string; done: string; finished: boolean };

/**
 * One conversation: send, stop, try again. The chat is created on the first question, with the tab it was asked on;
 * `onCreated` tells the caller its id. While noddo works, `working` is what it is doing now.
 *
 * A question refused for a limit is not part of the chat: it leaves the thread, its words go back to the field through
 * `onLimited`, and `limit` is the note the caller shows above the field until the limit lifts or an answer comes.
 */
export const useChatSession = (
  chatId: string | null,
  origin: ChatOrigin,
  onCreated: (id: string) => void,
  onLimited?: (text: string, files: AttachedFile[]) => void,
) => {
  const { store } = useAssistant();
  const { chats } = useChatState();
  const chat = chats.find((c) => c.id === chatId) ?? null;
  const preview = usePreviewWords();
  const live = useLiveWords();
  const [working, setWorking] = React.useState<WorkingStep[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [limit, setLimit] = React.useState<LimitReached | null>(null);
  const abort = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    const at = limit ? limitLiftsAt(limit) : null;
    if (at === null) return;
    // A timer longer than 2^31 ms fires at once; a month away is checked again a day later.
    const timer = setTimeout(
      () => (Date.now() >= at ? setLimit(null) : setLimit((l) => (l ? { ...l } : l))),
      Math.min(at - Date.now(), 86_400_000),
    );
    return () => clearTimeout(timer);
  }, [limit]);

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
    async (id: string, text: string, files: AttachedFile[], context: ChatContext | null, askedId?: string) => {
      if (!store) return;
      const controller = new AbortController();
      abort.current = controller;
      setBusy(true);
      setWorking([]);
      const current = store.getState().chats.find((c) => c.id === id);
      const history = current?.messages ?? [];
      const input = { text, files, context, history, signal: controller.signal, conversationId: current?.serverId ?? null };
      try {
        for await (const event of askNoddo(input, preview, live)) {
          if (event.type === "working") {
            const next = event;
            setWorking((steps) =>
              steps.at(-1)?.line === next.line
                ? steps
                : [...steps.map((step) => ({ ...step, finished: true })), { line: next.line, done: next.done, finished: false }],
            );
          } else if (event.type === "conversation") store.link(id, event.id);
          else if (event.type === "templateEdit") offerTemplateEdit(event.edit);
          else {
            const reached = event.blocks.find((b) => b.kind === "limit");
            const rest = event.blocks.filter((b) => b.kind !== "limit");
            setLimit(reached?.kind === "limit" ? { code: reached.code, params: reached.params } : null);
            if (rest.length > 0) store.append(id, { role: "noddo", blocks: rest, question: text });
            else if (askedId) {
              store.removeMessage(id, askedId);
              if (store.getState().chats.find((c) => c.id === id)?.messages.length === 0) store.remove(id);
              onLimited?.(text, files);
            }
          }
        }
      } catch (error) {
        // Stopped before anything came, or failed: either way the question is kept, with a way to ask it again.
        const stopped = controller.signal.aborted || (error instanceof DOMException && error.name === "AbortError");
        store.append(id, { role: "noddo", blocks: [stopped ? { kind: "unfinished", why: "stopped" } : { kind: "error" }], question: text });
      } finally {
        if (abort.current === controller) abort.current = null;
        setBusy(false);
        setWorking([]);
      }
    },
    [store, preview, live, onLimited],
  );

  const send = React.useCallback(
    (text: string, files: AttachedFile[], context: ChatContext | null, startedOn?: ChatOrigin) => {
      if (!store || busy || (!text.trim() && files.length === 0)) return;
      let id = chatId;
      if (!id || !store.getState().chats.some((c) => c.id === id)) {
        id = store.create(startedOn ?? origin).id;
        onCreated(id);
      }
      // A file's text rides with the question only: the chat kept in the browser holds its name, not its content.
      const kept = files.map(({ text: _text, ...file }) => file);
      const asked = store.append(id, { role: "me", text: text.trim(), files: kept.length > 0 ? kept : undefined });
      keepFiles(asked.id, files);
      void run(id, text.trim(), files, context, asked.id);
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
      const asked = chat.messages.slice(0, chat.messages.indexOf(message)).findLast((m) => m.role === "me");
      const files = asked?.role === "me" ? filesOf(asked.id, asked.files) : [];
      if (!files) {
        const last = chat.messages.at(-1);
        const told = last?.role === "noddo" && last.blocks.some((b) => b.kind === "unfinished" && b.why === "fileGone");
        if (!told) store.append(chat.id, { role: "noddo", blocks: [{ kind: "unfinished", why: "fileGone" }], question: message.question });
        return;
      }
      store.removeMessage(chat.id, messageId);
      void run(chat.id, message.question, files, context);
    },
    [store, chat, busy, run],
  );

  return { chat, send, stop, retry, busy, working, limit };
};
