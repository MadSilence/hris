"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { AddIcon, ArrowUp02Icon, Cancel01Icon, Mic01Icon, Pdf01Icon, File01Icon, StopIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { MiddleTruncate } from "@/components/ui/MiddleTruncate";
import { FieldError } from "@/components/desact/field-error";
import { cn } from "@/lib/cn";
import type { AttachedFile } from "@/models/assistant";
import { readAttachment } from "../chat/attachments";
import { useVoice, VOICE_BAR_COUNT } from "./useVoice";

/** Six lines, then the text scrolls inside: 20 px lines in the compact box, 22 px in the big one. */
const MAX_TEXT_HEIGHT = { compact: 120, big: 132 } as const;

/** The field's text and files, held by the screen that owns the field (it also takes files dropped on it). */
export const useAiFieldState = () => {
  const [text, setText] = React.useState("");
  return useControlledAiFieldState(text, setText, true);
};

/**
 * The same, with the text held by the caller. `clearText` decides whether sending empties the text too — a drafting
 * box keeps it for the caller to clear once the draft has come back.
 */
export const useControlledAiFieldState = (text: string, setText: (text: string) => void, clearText = false) => {
  const [files, setFiles] = React.useState<AttachedFile[]>([]);
  const area = React.useRef<HTMLTextAreaElement>(null);
  const addFiles = React.useCallback((list: FileList | File[]) => {
    const picked = Array.from(list);
    if (picked.length > 0) void Promise.all(picked.map(readAttachment)).then((next) => setFiles((current) => [...current, ...next]));
  }, []);
  const clear = React.useCallback(() => {
    if (clearText) setText("");
    setFiles([]);
  }, [clearText, setText]);
  /** Puts words into the box without sending them, and the reader after them. */
  const fill = React.useCallback(
    (words: string) => {
      setText(words);
      requestAnimationFrame(() => {
        const el = area.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(words.length, words.length);
      });
    },
    [setText],
  );
  return { text, setText, files, setFiles, addFiles, clear, fill, area };
};

export type AiFieldState = ReturnType<typeof useAiFieldState>;

/** A round 40 button in the field: "+", the microphone, × while listening. */
const FieldButton: React.FC<{ label: string; icon: Parameters<typeof Icon>[0]["icon"]; onClick: () => void; className?: string }> = ({
  label,
  icon,
  onClick,
  className,
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-tint text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus",
          className,
        )}
      >
        <Icon icon={icon} size="md" />
      </button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

/** "+": attach a file. The same control wherever AI takes input. */
export const AttachButton: React.FC<{ onFiles: (files: FileList) => void }> = ({ onFiles }) => {
  const t = useTranslations("assistant.field");
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <>
      <FieldButton label={t("attach")} icon={AddIcon} onClick={() => input.current?.click()} />
      <input
        ref={input}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          if (event.target.files) onFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </>
  );
};

/** The microphone. Left out where the browser cannot listen. */
export const MicButton: React.FC<{ supported: boolean; onClick: () => void }> = ({ supported, onClick }) => {
  const t = useTranslations("assistant.field");
  if (!supported) return null;
  return <FieldButton label={t("speak")} icon={Mic01Icon} onClick={onClick} />;
};

/** The chip on the field's first row: what noddo is looking at, with × to leave it out. */
export const ContextChip: React.FC<{ label: string; onDismiss?: () => void }> = ({ label, onDismiss }) => {
  const t = useTranslations("assistant.field");
  return (
    <span className="inline-flex h-6 max-w-full min-w-0 items-center gap-1 rounded-tag bg-accent-subtle pr-1.5 pl-2 text-hint font-medium text-accent-text">
      <span className="truncate">{label}</span>
      {onDismiss && (
        <button type="button" aria-label={t("removeContext")} onClick={onDismiss} className="flex shrink-0 items-center rounded-glyph outline-none focus-visible:shadow-focus">
          <Icon icon={Cancel01Icon} size="sm" className="size-3" />
        </button>
      )}
    </span>
  );
};

/** A file waiting in the field: its type, the name cut in the middle, ×. */
export const FileChip: React.FC<{ file: AttachedFile; onRemove?: () => void }> = ({ file, onRemove }) => {
  const t = useTranslations("assistant.field");
  const pdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  return (
    <span className="inline-flex h-10 max-w-[229px] min-w-0 items-center gap-2 rounded-popover border border-divider bg-canvas px-2.5">
      <Icon icon={pdf ? Pdf01Icon : File01Icon} size="sm" className={pdf ? "text-danger" : "text-tertiary"} />
      <MiddleTruncate text={file.name} className="text-label text-primary" />
      {onRemove && (
        <button type="button" aria-label={t("removeFile", { name: file.name })} onClick={onRemove} className="flex shrink-0 items-center text-danger outline-none focus-visible:shadow-focus">
          <Icon icon={Cancel01Icon} size="sm" className="size-3" />
        </button>
      )}
    </span>
  );
};

export type AiFieldSize = "big" | "compact";

type AiFieldProps = {
  state: AiFieldState;
  /** noddo is working: Send becomes Stop, in the accent colour; "Draft with AI" turns into its busy words. */
  busy?: boolean;
  onStop?: () => void;
  chip?: { label: string; onDismiss?: () => void } | null;
  placeholder?: string;
  /** `big` is a page's own box (Chat start, Agents & flows, New agent or flow); `compact` sits under a chat. */
  size?: AiFieldSize;
  /** A quiet line right after "+", in the big box only. */
  hint?: string;
  /**
   * The main button drafts instead of sending ("Draft with AI"): Enter is a new line and ⌘/Ctrl + Enter drafts, as
   * a description is written over several lines.
   */
  draft?: { label: string; busyLabel: string; hint?: { "data-hint": string } };
  /** The textarea's name when no visible label points at it. */
  label?: string;
  id?: string;
  invalid?: boolean;
  describedBy?: string;
  autoFocus?: boolean;
  className?: string;
} & (
  | { takesFiles: true; onSend: (text: string, files: AttachedFile[]) => void }
  /** Without `takesFiles` there is no "+": a file nobody reads cannot be attached. */
  | { takesFiles?: false; onSend: (text: string) => void }
);

/**
 * The one box wherever AI takes input — the panel, the Chat screen, Chat start, Agents & flows, the editor's AI
 * window: white, a hairline, the level-2 shadow; the border lights up in the company colour on hover, focus and while
 * there is text — never a grey fill. "+", where files are read, sits bottom left, the microphone beside the main button, which is last.
 * No spark inside: the spark belongs to whatever holds the box.
 */
export const AiField: React.FC<AiFieldProps> = ({
  state,
  takesFiles = false,
  onSend,
  busy = false,
  onStop,
  chip,
  placeholder,
  size = "compact",
  hint,
  draft,
  label,
  id,
  invalid = false,
  describedBy,
  autoFocus,
  className,
}) => {
  const t = useTranslations("assistant.field");
  const locale = useLocale();
  const { text, setText, files, setFiles, addFiles, clear, area } = state;
  const voice = useVoice(text, setText, locale);
  const big = size === "big";
  const emptyId = React.useId();
  const [pressedEmpty, setPressedEmpty] = React.useState(false);
  const empty = Boolean(draft) && pressedEmpty && !text.trim();

  // The text grows with what is typed, up to six lines.
  React.useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXT_HEIGHT[size])}px`;
  }, [text, size, area]);

  React.useEffect(() => {
    if (autoFocus) area.current?.focus();
  }, [autoFocus, area]);

  const send = () => {
    if (busy || voice.listening) return;
    // Never a greyed-out button: with nothing to send it puts the reader in the box.
    if (!text.trim() && (Boolean(draft) || files.length === 0)) {
      setPressedEmpty(true);
      area.current?.focus();
      return;
    }
    setPressedEmpty(false);
    onSend(text, files);
    clear();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    const modified = event.metaKey || event.ctrlKey;
    if (draft ? modified : !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  const chips = (Boolean(chip) || files.length > 0) && (
    <div className={cn("flex min-w-0 flex-wrap items-center gap-2", big ? "pb-2" : "col-span-3 pt-px pb-1.5")}>
      {chip && <ContextChip label={chip.label} onDismiss={chip.onDismiss} />}
      {files.map((file, i) => (
        <FileChip key={`${file.name}-${i}`} file={file} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />
      ))}
    </div>
  );

  const textarea = (
    <textarea
      ref={area}
      id={id}
      rows={1}
      value={text}
      aria-label={label ?? t("label")}
      aria-invalid={invalid || empty || undefined}
      aria-describedby={empty ? emptyId : describedBy}
      placeholder={placeholder ?? t("placeholder")}
      onChange={(event) => setText(event.target.value)}
      onKeyDown={onKeyDown}
      readOnly={voice.listening || (busy && Boolean(draft))}
      className={cn(
        "min-w-0 resize-none bg-transparent text-primary outline-none placeholder:text-tertiary",
        big ? "min-h-14 w-full pr-2 text-status-line" : "self-center py-2.5 text-body placeholder:truncate",
      )}
    />
  );

  const main = draft ? (
    <Button type="button" {...draft.hint} size="sm" onClick={send} loading={busy} className="ml-2">
      {busy ? draft.busyLabel : draft.label}
    </Button>
  ) : busy && onStop ? (
    <SendButton label={t("stop")} icon={StopIcon} onClick={onStop} />
  ) : (
    <SendButton label={t("send")} icon={ArrowUp02Icon} onClick={send} busy={busy} />
  );

  const right = (
    <div className="flex shrink-0 items-center" onClick={(event) => event.stopPropagation()}>
      {voice.listening ? (
        <VoiceControls voice={voice} />
      ) : (
        <>
          <MicButton supported={voice.supported} onClick={voice.start} />
          {main}
        </>
      )}
    </div>
  );

  const attach = takesFiles && (
    <span className="flex shrink-0" onClick={(event) => event.stopPropagation()}>
      <AttachButton onFiles={addFiles} />
    </span>
  );

  return (
    <>
      <div
        className={cn(
          "min-w-0 cursor-text rounded-panel border bg-card shadow-popover transition-colors duration-(--duration-hover)",
          invalid || empty ? "border-danger" : cn("hover:border-accent-ring focus-within:border-accent-ring", voice.listening || text ? "border-accent-ring" : "border-divider"),
          big ? "flex flex-col pt-4 pr-2.5 pb-2.5 pl-[18px]" : "grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-1.5 py-2 pr-2 pl-3.5",
          className,
        )}
        onClick={() => area.current?.focus()}
      >
        {big ? (
          <>
            {chips}
            {textarea}
            <div className="-ml-2 flex min-w-0 items-center gap-1">
              {attach}
              {hint && <span className="min-w-0 truncate text-hint text-tertiary">{hint}</span>}
              <span className="flex-1" />
              {right}
            </div>
          </>
        ) : (
          <>
            {chips}
            <span className={cn("flex", attach && "-ml-1.5")}>{attach}</span>
            {textarea}
            {right}
          </>
        )}
      </div>
      {empty && <FieldError id={emptyId}>{t("emptyDraft")}</FieldError>}
    </>
  );
};

const SendButton: React.FC<{ label: string; icon: Parameters<typeof Icon>[0]["icon"]; onClick: () => void; busy?: boolean }> = ({
  label,
  icon,
  onClick,
  busy = false,
}) => (
  <button
    type="button"
    aria-label={label}
    aria-busy={busy || undefined}
    onClick={onClick}
    className="ml-2 flex size-10 shrink-0 items-center justify-center rounded-tint bg-accent text-on-accent outline-none hover:bg-accent-hover focus-visible:shadow-focus"
  >
    {busy ? <NodRing size="sm" label="" className="text-current" /> : <Icon icon={icon} size="md" />}
  </button>
);

/** Bar heights by loudness: silence stays a low flat row, a full voice reaches the top. */
const BAR_HEIGHTS = ["h-[4px]", "h-[6px]", "h-[9px]", "h-[12px]", "h-[15px]", "h-[18px]", "h-[21px]", "h-[24px]"];
const barHeight = (level: number) => BAR_HEIGHTS[Math.min(BAR_HEIGHTS.length - 1, Math.round(level * (BAR_HEIGHTS.length - 1)))];

/** While listening: the accent dot and the live level, newest on the right, the older ones moving left. */
const VoiceLevel: React.FC<{ levels: number[] }> = ({ levels }) => (
  <span aria-hidden className="mr-2 flex h-6 items-center gap-[3px]">
    <span className="mr-2 size-2.5 rounded-pill bg-accent shadow-focus" />
    {levels.slice(-VOICE_BAR_COUNT).map((level, i) => (
      <i key={i} className={cn("block w-[3px] rounded-glyph bg-accent-ring transition-[height] duration-(--duration-hover)", barHeight(level))} />
    ))}
  </span>
);

/** Dictating, in place of the microphone and the main button: the live level, × to drop the words, ✓ to keep them. */
export const VoiceControls: React.FC<{ voice: Pick<ReturnType<typeof useVoice>, "levels" | "drop" | "keep"> }> = ({ voice }) => {
  const t = useTranslations("assistant.field");
  return (
    <>
      <VoiceLevel levels={voice.levels} />
      <FieldButton label={t("dropVoice")} icon={Cancel01Icon} onClick={voice.drop} />
      <SendButton label={t("keepVoice")} icon={Tick02Icon} onClick={voice.keep} />
    </>
  );
};
