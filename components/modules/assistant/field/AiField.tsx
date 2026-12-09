"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { AddIcon, AiMagicIcon, ArrowUp02Icon, CancelIcon, Mic01Icon, Pdf01Icon, File01Icon, StopIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { MiddleTruncate } from "@/components/ui/MiddleTruncate";
import { cn } from "@/lib/cn";
import type { AttachedFile } from "../model/types";
import { useVoice } from "./useVoice";

/** Grid rows by number: the chip row, the text, the buttons. */
const ROW: Record<number, string> = { 1: "row-start-1", 2: "row-start-2", 3: "row-start-3" };

/** Six lines of 20 px, then the text scrolls inside. */
const MAX_TEXT_HEIGHT = 120;

/** The field's text and files, held by the screen that owns the field (it also takes files dropped on it). */
export const useAiFieldState = () => {
  const [text, setText] = React.useState("");
  const [files, setFiles] = React.useState<AttachedFile[]>([]);
  const addFiles = React.useCallback((list: FileList | File[]) => {
    const next = Array.from(list).map((f) => ({ name: f.name, size: f.size, type: f.type }));
    if (next.length > 0) setFiles((current) => [...current, ...next]);
  }, []);
  const clear = React.useCallback(() => {
    setText("");
    setFiles([]);
  }, []);
  return { text, setText, files, setFiles, addFiles, clear };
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
          <Icon icon={CancelIcon} size="sm" className="size-3" />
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
          <Icon icon={CancelIcon} size="sm" className="size-3" />
        </button>
      )}
    </span>
  );
};

type AiFieldProps = {
  state: AiFieldState;
  onSend: (text: string, files: AttachedFile[]) => void;
  /** noddo is working: Send becomes Stop, in the accent colour. */
  busy?: boolean;
  onStop?: () => void;
  chip?: { label: string; onDismiss?: () => void } | null;
  placeholder?: string;
  /** `tall` is the Chat start's field (720 × 124, radius 20). */
  variant?: "standard" | "tall";
  autoFocus?: boolean;
  className?: string;
};

/**
 * The one field wherever AI takes input — the panel, the Chat screen, New agent or flow, the empty Agents & flows:
 * the context chip, the text (up to six lines; Shift + Enter for a new line), "+" for a file, the microphone, Send.
 * Short text sits in the buttons' row; longer text takes the full width above it.
 */
export const AiField: React.FC<AiFieldProps> = ({ state, onSend, busy = false, onStop, chip, placeholder, variant = "standard", autoFocus, className }) => {
  const t = useTranslations("assistant.field");
  const locale = useLocale();
  const area = React.useRef<HTMLTextAreaElement>(null);
  const { text, setText, files, setFiles, addFiles, clear } = state;
  const voice = useVoice(text, setText, locale);
  const [tall, setTall] = React.useState(false);

  // The text grows with what is typed, up to six lines; past one line it moves above the buttons.
  React.useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXT_HEIGHT)}px`;
    setTall(el.scrollHeight > 24 || text.includes("\n"));
  }, [text]);

  React.useEffect(() => {
    if (autoFocus) area.current?.focus();
  }, [autoFocus]);

  const send = () => {
    if (busy || voice.listening || (!text.trim() && files.length === 0)) return;
    onSend(text, files);
    clear();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  };

  const expanded = tall || voice.listening;
  const hasTop = Boolean(chip) || files.length > 0;
  const textRow = hasTop ? 2 : 1;
  const bottomRow = expanded ? textRow + 1 : textRow;

  return (
    <div
      className={cn(
        "grid min-w-0 cursor-text items-end gap-x-2 border bg-card py-2 pr-2 pl-3.5",
        variant === "tall" ? "min-h-[124px] rounded-panel" : "rounded-ai-box",
        voice.listening || text ? "border-accent-ring" : "border-field",
        "focus-within:border-accent-ring",
        "grid-cols-[auto_minmax(0,1fr)_auto]",
        className,
      )}
      onClick={() => area.current?.focus()}
    >
      {hasTop && (
        <div className="col-span-3 row-start-1 flex min-w-0 flex-wrap items-center gap-2 pt-px pb-1.5">
          {chip && <ContextChip label={chip.label} onDismiss={chip.onDismiss} />}
          {files.map((file, i) => (
            <FileChip key={`${file.name}-${i}`} file={file} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />
          ))}
        </div>
      )}
      <Icon icon={AiMagicIcon} size="md" className={cn("col-start-1 mb-2.5 text-accent", ROW[bottomRow])} />
      <textarea
        ref={area}
        rows={1}
        value={text}
        aria-label={t("label")}
        placeholder={placeholder ?? t("placeholder")}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        readOnly={voice.listening}
        className={cn(
          "min-w-0 resize-none self-center bg-transparent text-body text-primary outline-none placeholder:text-disabled",
          ROW[textRow],
          expanded ? "col-span-3 col-start-1 pt-1 pr-1.5 pb-1.5" : "col-start-2 py-2.5",
          "placeholder:truncate",
        )}
      />
      <div className={cn("col-start-3 flex items-center", ROW[bottomRow])} onClick={(event) => event.stopPropagation()}>
        {voice.listening ? (
          <>
            <VoiceLevel />
            <FieldButton label={t("dropVoice")} icon={CancelIcon} onClick={voice.drop} />
            <SendButton label={t("keepVoice")} icon={Tick02Icon} onClick={voice.keep} />
          </>
        ) : (
          <>
            <AttachButton onFiles={addFiles} />
            <MicButton supported={voice.supported} onClick={voice.start} />
            {busy ? (
              <SendButton label={t("stop")} icon={StopIcon} onClick={() => onStop?.()} />
            ) : (
              <SendButton label={t("send")} icon={ArrowUp02Icon} onClick={send} />
            )}
          </>
        )}
      </div>
    </div>
  );
};

const SendButton: React.FC<{ label: string; icon: Parameters<typeof Icon>[0]["icon"]; onClick: () => void }> = ({ label, icon, onClick }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className="ml-2 flex size-10 shrink-0 items-center justify-center rounded-tint bg-accent text-on-accent outline-none hover:bg-accent-hover focus-visible:shadow-focus"
  >
    <Icon icon={icon} size="md" />
  </button>
);

/** While listening: the accent dot and a row of bars in the accent ring colour. */
const VOICE_BARS = [
  "h-[6px]", "h-[10px]", "h-[16px]", "h-[22px]", "h-[14px]", "h-[8px]", "h-[18px]", "h-[24px]",
  "h-[12px]", "h-[6px]", "h-[10px]", "h-[20px]", "h-[14px]", "h-[8px]", "h-[4px]", "h-[4px]",
];
const VoiceLevel: React.FC = () => (
  <span aria-hidden className="mr-2 flex items-center gap-[3px]">
    <span className="mr-2 size-2.5 rounded-pill bg-accent shadow-focus" />
    {VOICE_BARS.map((height, i) => (
      <i key={i} className={cn("block w-[3px] rounded-glyph bg-accent-ring", height)} />
    ))}
  </span>
);
