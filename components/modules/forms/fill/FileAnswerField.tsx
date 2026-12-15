"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Attachment01Icon, Cancel01Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Progress } from "@/components/desact/progress";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/formatBytes";
import type { FileAnswer } from "@/models/forms";

/** A file on its way, or one refused before it became an answer — shown in the answer's row. */
export type LocalFile = { name: string; size: number; progress: number | null; error: string | null };

/**
 * A file question: a drop area, then the file's row with × to take it back. On a phone there is nothing to drop
 * onto, so the area reads "Choose a file".
 */
export function FileAnswerField({ id, value, local, invalid, describedBy, disabled, onPick, onRemove }: {
  id: string;
  value: FileAnswer | null;
  local: LocalFile | null;
  invalid: boolean;
  describedBy?: string;
  disabled?: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
}) {
  const t = useTranslations("formsFill");
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const row = local ?? (value ? { name: value.name, size: value.size, progress: null, error: null } : null);
  if (row) {
    const uploading = row.progress !== null;
    return (
      <div
        className={cn(
          "flex min-h-14 flex-col justify-center gap-2 rounded-control border bg-card px-4 py-3",
          invalid || row.error ? "border-danger" : "border-field",
        )}
        aria-describedby={describedBy}
      >
        <div className="flex items-center gap-2">
          <Icon icon={Attachment01Icon} size="sm" className="text-tertiary" />
          <span className="min-w-0 truncate text-body text-primary">{row.name}</span>
          <span className="shrink-0 text-body text-tertiary">{formatBytes(row.size)}</span>
          <button
            type="button"
            className="ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-control text-tertiary hover:bg-subtle hover:text-primary disabled:opacity-60"
            aria-label={t("file.remove", { name: row.name })}
            disabled={disabled || uploading}
            onClick={onRemove}
          >
            <Icon icon={Cancel01Icon} size="sm" />
          </button>
        </div>
        {uploading && <Progress value={row.progress ?? 0} aria-label={t("file.uploading", { name: row.name })} />}
      </div>
    );
  }

  const pick = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onPick(file);
  };

  return (
    <>
      <input
        ref={input}
        id={id}
        type="file"
        className="sr-only"
        tabIndex={-1}
        disabled={disabled}
        aria-describedby={describedBy}
        onChange={(e) => {
          pick(e.currentTarget.files);
          e.currentTarget.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!disabled) pick(e.dataTransfer.files);
        }}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(
          "flex h-18 w-full items-center justify-center gap-2 rounded-control border border-dashed px-4 text-body text-tertiary transition-colors",
          over ? "border-accent bg-accent-subtle" : invalid ? "border-danger" : "border-field hover:bg-subtle",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        <Icon icon={Upload04Icon} size="sm" />
        <span className="hidden sm:inline">
          {t.rich("file.drop", { choose: (chunks) => <span className="text-accent-text">{chunks}</span> })}
        </span>
        <span className="text-accent-text sm:hidden">{t("file.choose")}</span>
      </button>
    </>
  );
}
