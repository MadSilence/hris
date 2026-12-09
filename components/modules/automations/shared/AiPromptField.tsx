"use client";

import * as React from "react";
import { SparklesIcon } from "@hugeicons/core-free-icons";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import type { AiPromptFieldProps } from "@/components/modules/automations/contracts";
import { cn } from "@/lib/cn";
import { AttachButton, FileChip, MicButton, useVoice, type AttachedFile } from "@/components/modules/assistant";

/**
 * The noddo AI prompt: a textarea with "+", the microphone and "Draft with AI" inside its lower edge. The button is
 * never shown disabled: with the field empty it focuses the field. Grows to six lines, then scrolls; ⌘/Ctrl + Enter
 * sends.
 * The grey example is the one exception to "no example in a placeholder".
 */
export const AiPromptField: React.FC<AiPromptFieldProps & { className?: string; autoFocus?: boolean }> = ({
  value,
  onChange,
  onSubmit,
  busy = false,
  error,
  variant = "page",
  className,
  autoFocus,
}) => {
  const t = useTranslations("automationsList");
  const id = React.useId();
  const fieldRef = React.useRef<HTMLTextAreaElement>(null);
  const [files, setFiles] = React.useState<AttachedFile[]>([]);
  const voice = useVoice(value, onChange, useLocale());
  const send = () => {
    if (busy || voice.listening) return;
    if (value.trim().length === 0) {
      fieldRef.current?.focus();
      return;
    }
    onSubmit(value.trim());
  };

  return (
    <div className={cn("flex w-full flex-col", className)}>
      <label htmlFor={id} className={variant === "dialog" ? "mb-1.5 text-label text-primary" : "sr-only"}>
        {t("ai.label")}
      </label>
      <div
        className={cn(
          "flex flex-col gap-2 rounded-control border bg-card p-3",
          "transition-[border-color,box-shadow] duration-(--duration-hover)",
          error ? "border-danger" : "border-strong hover:bg-subtle focus-within:border-accent focus-within:shadow-focus",
        )}
      >
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {files.map((file, i) => (
              <FileChip key={`${file.name}-${i}`} file={file} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />
            ))}
          </div>
        )}
        <textarea
          ref={fieldRef}
          id={id}
          value={value}
          autoFocus={autoFocus}
          readOnly={busy}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              send();
            }
          }}
          placeholder={variant === "dialog" ? t("ai.exampleLong") : t("ai.example")}
          rows={variant === "window" ? 2 : 3}
          className="field-sizing-content max-h-36 min-h-10 w-full resize-none overflow-y-auto bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
        />
        <div className="flex items-end justify-between gap-3">
          {variant === "window" ? (
            <span />
          ) : (
            <span className="text-hint text-tertiary">{variant === "dialog" ? t("ai.hintDialog") : t("ai.hintPage")}</span>
          )}
          <span className="ml-auto flex items-center">
            <AttachButton
              onFiles={(list) => setFiles((current) => [...current, ...Array.from(list).map((f) => ({ name: f.name, size: f.size, type: f.type }))])}
            />
            <MicButton supported={voice.supported} onClick={voice.listening ? voice.keep : voice.start} />
          </span>
          <Button type="button" size="sm" onClick={send} loading={busy}>
            {!busy && <Icon icon={SparklesIcon} size="sm" />}
            {busy ? t("ai.busy") : t("ai.submit")}
          </Button>
        </div>
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
};

