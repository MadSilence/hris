"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Alert02Icon, ArrowUp02Icon, SparklesIcon, Undo02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { AttachButton, FileChip, MicButton, useVoice, type AttachedFile } from "@/components/modules/assistant";
import type { AiReply, AiTurn } from "./noddoAiDraft";

/** "Drafted by AI — review before turning on". */
export const DraftedByAiLabel: React.FC = () => {
  const t = useTranslations("automationsEditor");
  return (
    <span className="inline-flex items-center gap-1 rounded-tag bg-accent-subtle px-1.5 py-0.5 text-hint text-accent-text">
      <Icon icon={SparklesIcon} size="sm" className="size-3.5" />
      {t("ai.draftedLabel")}
    </span>
  );
};

/** One reply of noddo AI, in every state the design draws. */
export const AiReplyView: React.FC<{ reply: AiReply; undone?: boolean; onUndo?: () => void; onRetry?: () => void }> = ({
  reply,
  undone,
  onUndo,
  onRetry,
}) => {
  const t = useTranslations("automationsEditor");
  switch (reply.kind) {
    case "notConnected":
      return <p className="text-body text-primary">{t("ai.notConnected")}</p>;
    case "error":
      return (
        <div className="flex flex-col items-start gap-2">
          <p className="flex items-start gap-1.5 text-body text-status-declined-text">
            <Icon icon={Alert02Icon} size="sm" className="mt-0.5 shrink-0" />
            {t("ai.error")}
          </p>
          {onRetry && (
            <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
              {t("ai.tryAgain")}
            </Button>
          )}
        </div>
      );
    case "draft":
    case "cantDo":
      return (
        <div className="flex flex-col items-start gap-2">
          <p className="text-body text-primary">{reply.message}</p>
          {reply.changedSteps > 0 && <div className="flex items-center gap-2 text-hint text-tertiary">
            <span>{t("ai.changed", { count: reply.changedSteps })}</span>
            {onUndo && !undone && (
              <Button type="button" variant="ghost" size="sm" onClick={onUndo}>
                <Icon icon={Undo02Icon} size="sm" />
                {t("ai.undo")}
              </Button>
            )}
          </div>}
          {reply.kind === "draft" && <DraftedByAiLabel />}
        </div>
      );
  }
};

/**
 * The noddo AI tool window: the conversation, with {@link AiComposer} as its footer. Not connected yet: a prompt gets
 * the fixed reply, and the text stays.
 */
export const AiWindow: React.FC<{
  turns: AiTurn[];
  onSubmit: (prompt: string) => void;
  onUndo: (turnId: number) => void;
}> = ({ turns, onSubmit, onUndo }) => {
  const t = useTranslations("automationsEditor");
  const endRef = React.useRef<HTMLDivElement>(null);
  // A block body, not an expression: Chromium's `scrollIntoView` now returns a Promise, and an effect that returns
  // anything but a function or nothing breaks the page on unmount ("destroy is not a function").
  React.useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [turns.length]);

  return (
    <div className="flex min-h-full flex-col gap-4">
      {turns.length === 0 && <p className="text-body text-tertiary">{t("ai.intro")}</p>}
      <ol className="flex flex-col gap-4" aria-live="polite">
        {turns.map((turn) => (
          <li key={turn.id} className="flex flex-col gap-2">
            <p className="sr-only">{t("ai.you")}</p>
            <p className="self-end rounded-popover bg-mist px-3 py-2 text-body text-primary whitespace-pre-line">{turn.prompt}</p>
            {turn.reply && (
              <div className="flex items-start gap-2">
                <Icon icon={SparklesIcon} size="sm" className="mt-0.5 shrink-0 text-accent-text" />
                <AiReplyView reply={turn.reply} undone={turn.undone} onUndo={() => onUndo(turn.id)} onRetry={() => onSubmit(turn.prompt)} />
              </div>
            )}
          </li>
        ))}
      </ol>
      <div ref={endRef} />
    </div>
  );
};

/**
 * The reply box of the noddo AI window, pinned to the bottom. The send button is never greyed: with nothing typed it
 * puts the focus in the field. ⌘/Ctrl + Enter sends too. "+" and the microphone are the same as in every AI field.
 */
export const AiComposer: React.FC<{
  value: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSubmit: (prompt: string) => void;
}> = ({ value, busy, onChange, onSubmit }) => {
  const t = useTranslations("automationsEditor");
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const [files, setFiles] = React.useState<AttachedFile[]>([]);
  const voice = useVoice(value, onChange, useLocale());
  const send = () => {
    if (busy || voice.listening) return;
    const prompt = value.trim();
    if (!prompt) {
      ref.current?.focus();
      return;
    }
    onSubmit(prompt);
    setFiles([]);
  };
  return (
    <div className="shrink-0 border-t border-divider px-5 pt-4 pb-5">
      {files.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {files.map((file, i) => (
            <FileChip key={`${file.name}-${i}`} file={file} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />
          ))}
        </div>
      )}
      <div className="flex items-end gap-1 rounded-control border border-strong bg-card px-3 py-2.5 transition-[border-color,box-shadow] duration-(--duration-hover) hover:bg-subtle focus-within:border-accent focus-within:shadow-focus">
        <textarea
          ref={ref}
          value={value}
          readOnly={busy}
          aria-label={t("ai.composerLabel")}
          placeholder={t("ai.composerPlaceholder")}
          rows={1}
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              send();
            }
          }}
          className="field-sizing-content max-h-36 min-h-8 min-w-0 flex-1 resize-none self-center overflow-y-auto bg-transparent py-1.5 text-body text-primary outline-none placeholder:text-tertiary"
        />
        <AttachButton
          onFiles={(list) => setFiles((current) => [...current, ...Array.from(list).map((f) => ({ name: f.name, size: f.size, type: f.type }))])}
        />
        <MicButton supported={voice.supported} onClick={voice.listening ? voice.keep : voice.start} />
        <Button type="button" size="icon-sm" onClick={send} loading={busy} aria-label={t("ai.send")} className="mb-1 ml-1">
          {!busy && <Icon icon={ArrowUp02Icon} size="sm" />}
        </Button>
      </div>
    </div>
  );
};
