"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon, Alert02Icon, SparklesIcon, Undo02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { AiField, AnswerActions, EarlierLines, useControlledAiFieldState, type EchoLine } from "@/components/modules/assistant";
import type { ReportAiReply, ReportAiTurn } from "./reportAiDraft";

/** "Drafted by AI — review before saving". */
const DraftedLabel: React.FC = () => {
  const t = useTranslations("reportEditor.ai");
  return (
    <span className="inline-flex items-center gap-1 rounded-tag bg-accent-subtle px-1.5 py-0.5 text-hint text-accent-text">
      <Icon icon={SparklesIcon} size="sm" className="size-3.5" />
      {t("drafted")}
    </span>
  );
};

const ReplyView: React.FC<{ reply: ReportAiReply; undone?: boolean; onUndo: () => void; onRetry: () => void }> = ({
  reply,
  undone,
  onUndo,
  onRetry,
}) => {
  const t = useTranslations("reportEditor.ai");
  switch (reply.kind) {
    case "notConnected":
      return <p className="text-body text-primary">{t("notConnected")}</p>;
    case "error":
      return (
        <div className="flex flex-col items-start gap-2">
          <p className="flex items-start gap-1.5 text-body text-status-declined-text">
            <Icon icon={Alert02Icon} size="sm" className="mt-0.5 shrink-0" />
            {t("error")}
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
            {t("tryAgain")}
          </Button>
        </div>
      );
    case "draft":
    case "cantDo":
      return (
        <div className="flex flex-col items-start gap-2">
          <p className="text-body text-primary">{reply.message}</p>
          {reply.kind === "draft" && <DraftedLabel />}
          <div className="flex items-center gap-2">
            <AnswerActions text={reply.message} onAskAgain={onRetry} />
            {reply.definition && !undone && (
              <Button type="button" variant="ghost" size="sm" onClick={onUndo}>
                <Icon icon={Undo02Icon} size="sm" />
                {t("undo")}
              </Button>
            )}
          </div>
        </div>
      );
  }
};

/**
 * The report editor's noddo AI window: before anything is asked, the chat's start with three examples; then the
 * conversation, each draft already on the report to the right, with Undo.
 */
export const ReportAiWindow: React.FC<{
  turns: ReportAiTurn[];
  fromChat: boolean;
  /** The chat it was opened from, replayed above "Opened from Chat". */
  earlier?: EchoLine[];
  onSubmit: (prompt: string) => void;
  onUndo: (turnId: number) => void;
}> = ({ turns, fromChat, earlier = [], onSubmit, onUndo }) => {
  const t = useTranslations("reportEditor.ai");
  const endRef = React.useRef<HTMLDivElement>(null);
  // A block body: an effect that returns scrollIntoView's Promise breaks the page on unmount.
  React.useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [turns.length]);

  if (turns.length === 0 && !fromChat) {
    return (
      <div className="flex min-h-full flex-col justify-end gap-4">
        <span className="flex size-14 items-center justify-center rounded-card bg-accent-subtle">
          <Icon icon={AiMagicIcon} size="lg" className="size-8 text-accent" />
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="text-dialog-title text-primary">{t("title")}</h3>
          <p className="text-body text-tertiary">{t("line")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["one", "two", "three"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onSubmit(t(`examples.${key}`))}
              className="h-8 rounded-pill border border-field bg-card px-3 text-label text-secondary outline-none hover:bg-subtle hover:text-primary focus-visible:shadow-focus"
            >
              {t(`examples.${key}`)}
            </button>
          ))}
        </div>
      </div>
    );
  }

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
                <Icon icon={SparklesIcon} size="sm" className="mt-0.5 shrink-0 text-accent-text" />
                <ReplyView
                  reply={turn.reply}
                  undone={turn.undone}
                  onUndo={() => onUndo(turn.id)}
                  onRetry={() => onSubmit(turn.prompt)}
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

/** The AI box under the window: "About: this report", and "Ask for a change" once there is a draft. */
export const ReportAiComposer: React.FC<{
  value: string;
  busy: boolean;
  asked: boolean;
  onChange: (value: string) => void;
  onSubmit: (prompt: string) => void;
}> = ({ value, busy, asked, onChange, onSubmit }) => {
  const t = useTranslations("reportEditor.ai");
  const state = useControlledAiFieldState(value, onChange);
  return (
    <div className="shrink-0 px-4 pt-3 pb-4">
      <AiField
        state={state}
        size="compact"
        label={t("label")}
        chip={{ label: t("about") }}
        placeholder={asked ? t("askForChange") : t("placeholder")}
        busy={busy}
        onSend={(text) => {
          const prompt = text.trim();
          if (prompt && !busy) onSubmit(prompt);
        }}
      />
    </div>
  );
};
