"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon, Alert02Icon, Undo02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EarlierLines } from "../chat/EarlierLines";
import { AnswerActions } from "../chat/AnswerActions";
import { AiField, useControlledAiFieldState } from "../field/AiField";
import type { EditorAi, EditorAiReply } from "./useEditorAi";

/** What each editor says in its own words. */
export type EditorAiWords = { notConnected: string; error: string; drafted: string };

const ReplyView: React.FC<{ reply: EditorAiReply; words: EditorAiWords; onUndo?: () => void; onRetry: () => void }> = ({
  reply,
  words,
  onUndo,
  onRetry,
}) => {
  const t = useTranslations("assistant.editor");
  if (reply.kind === "notConnected") return <p className="text-body text-primary">{words.notConnected}</p>;
  if (reply.kind === "error") {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="flex items-start gap-1.5 text-body text-status-declined-text">
          <Icon icon={Alert02Icon} size="sm" className="mt-0.5 shrink-0" />
          {words.error}
        </p>
        <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
          {t("tryAgain")}
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-body text-primary">{reply.message}</p>
      {reply.changed && <p className="text-hint text-tertiary">{reply.changed}</p>}
      {reply.kind === "draft" && (
        <span className="inline-flex items-center gap-1 rounded-tag bg-accent-subtle px-1.5 py-0.5 text-hint text-accent-text">
          <Icon icon={AiMagicIcon} size="sm" className="size-3.5" />
          {words.drafted}
        </span>
      )}
      <div className="flex items-center gap-2">
        <AnswerActions text={reply.message} onAskAgain={onRetry} />
        {onUndo && (
          <Button type="button" variant="ghost" size="sm" onClick={onUndo}>
            <Icon icon={Undo02Icon} size="sm" />
            {t("undo")}
          </Button>
        )}
      </div>
    </div>
  );
};

/** An editor's noddo AI window: the conversation, each draft already in the editor, with Undo. */
export const EditorAiWindow: React.FC<{
  ai: Pick<EditorAi, "turns" | "ask" | "undo" | "earlier" | "fromChat">;
  words: EditorAiWords;
  /** What the window opens with, before anything is asked. */
  start: React.ReactNode;
}> = ({ ai, words, start }) => {
  const t = useTranslations("assistant.editor");
  const { turns, ask, undo, earlier, fromChat } = ai;
  const endRef = React.useRef<HTMLDivElement>(null);
  // A block body: an effect that returns scrollIntoView's Promise breaks the page on unmount.
  React.useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [turns.length]);

  if (turns.length === 0 && !fromChat) return <>{start}</>;
  return (
    <div className="flex min-h-full flex-col gap-4">
      {fromChat && <EarlierLines lines={earlier} />}
      {fromChat && (
        <div className="flex items-center gap-3" data-slot="opened-from-chat">
          <span aria-hidden className="h-px flex-1 bg-divider" />
          <span className="text-hint text-tertiary">{t("openedFromChat")}</span>
          <span aria-hidden className="h-px flex-1 bg-divider" />
        </div>
      )}
      <ol className="flex flex-col gap-4" aria-live="polite">
        {turns.map((turn) => (
          <li key={turn.id} className="flex flex-col gap-2">
            <p className="sr-only">{t("you")}</p>
            <p className="self-end rounded-popover bg-mist px-3 py-2 text-body whitespace-pre-line text-primary">{turn.prompt}</p>
            {turn.reply && (
              <div className="flex items-start gap-2">
                <Icon icon={AiMagicIcon} size="sm" className="mt-0.5 shrink-0 text-accent-text" />
                <ReplyView
                  reply={turn.reply}
                  words={words}
                  onUndo={turn.canUndo ? () => undo(turn.id) : undefined}
                  onRetry={() => void ask(turn.prompt)}
                />
              </div>
            )}
          </li>
        ))}
      </ol>
      <div ref={endRef} />
    </div>
  );
};

/** The AI box pinned under the window, as under every chat. */
export const EditorAiComposer: React.FC<{
  ai: Pick<EditorAi, "value" | "setValue" | "busy" | "ask">;
  label: string;
  placeholder: string;
  about?: string;
}> = ({ ai, label, placeholder, about }) => {
  const state = useControlledAiFieldState(ai.value, ai.setValue);
  return (
    <div className="shrink-0 px-4 pt-3 pb-4">
      <AiField
        state={state}
        label={label}
        chip={about ? { label: about } : null}
        placeholder={placeholder}
        busy={ai.busy}
        onSend={(text) => {
          const prompt = text.trim();
          if (prompt) void ai.ask(prompt);
        }}
      />
    </div>
  );
};
