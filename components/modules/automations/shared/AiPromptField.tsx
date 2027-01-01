"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { FieldError } from "@/components/desact/field-error";
import type { AiPromptFieldProps } from "@/components/modules/automations/contracts";
import { cn } from "@/lib/cn";
import { AiField, useControlledAiFieldState } from "@/components/modules/assistant";
import { useHint } from "@/components/modules/hints";

/**
 * The noddo AI prompt: the AI box with "+", the microphone and "Draft with AI". The button is never shown disabled:
 * with the box empty it focuses it. Grows to six lines, then scrolls; ⌘/Ctrl + Enter drafts.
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
  const draftHint = useHint("draft-with-ai", variant === "dialog" && !busy);
  const state = useControlledAiFieldState(value, onChange);

  return (
    <div className={cn("flex w-full flex-col", className)}>
      {variant === "dialog" && (
        <label htmlFor={id} className="mb-1.5 text-label text-primary">
          {t("ai.label")}
        </label>
      )}
      <AiField
        state={state}
        takesFiles
        id={id}
        size={variant === "window" ? "compact" : "big"}
        label={t("ai.label")}
        placeholder={variant === "dialog" ? t("ai.exampleLong") : t("ai.example")}
        hint={variant === "window" ? undefined : variant === "dialog" ? t("ai.hintDialog") : t("ai.hintPage")}
        draft={{ label: t("ai.submit"), busyLabel: t("ai.busy"), hint: variant === "dialog" ? draftHint : undefined }}
        busy={busy}
        onSend={(text, files) => onSubmit(text.trim(), files)}
        invalid={Boolean(error)}
        describedBy={error ? `${id}-error` : undefined}
        autoFocus={autoFocus}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
};
