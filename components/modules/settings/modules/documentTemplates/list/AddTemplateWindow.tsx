"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { AiField, useAssistantShown, useControlledAiFieldState } from "@/components/modules/assistant";
import type { AttachedFile } from "@/models/assistant";

/** Add template: describe it to noddo AI, bring a document, or start from an empty page. */
export const AddTemplateWindow: React.FC<{
  /** What was described before, when the draft did not work out. */
  description: string;
  failed: boolean;
  creating: boolean;
  /** Resolves to why it was refused, or null once the editor is on its way. */
  onDraft: (description: string, files: AttachedFile[]) => Promise<string | null>;
  onImport: () => void;
  onScratch: () => void;
  onClose: () => void;
}> = ({ description, failed, creating, onDraft, onImport, onScratch, onClose }) => {
  const t = useTranslations("documentTemplates.addWindow");
  const tCommon = useTranslations("common");
  const assistant = useAssistantShown();
  const id = React.useId();
  const [text, setText] = React.useState(description);
  const [error, setError] = React.useState<string | null>(failed ? t("failed") : null);
  const [busy, setBusy] = React.useState(false);
  const state = useControlledAiFieldState(text, (next) => {
    setText(next);
    setError(null);
  });

  const draft = async (asked: string, files: AttachedFile[]) => {
    if (busy) return;
    if (!asked.trim()) return setError(t("empty"));
    setBusy(true);
    setError(null);
    const refusal = await onDraft(asked.trim(), files);
    setBusy(false);
    setError(refusal);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent size="lg" hideClose aria-describedby={undefined} className="flex max-h-[calc(100dvh-4rem)] flex-col gap-0 bg-card p-0 sm:max-w-[960px]">
        <DialogHeader className="flex-row items-center justify-between gap-4 px-6 pt-6">
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" className="text-secondary" aria-label={tCommon("actions.close")}>
              <Icon icon={Cancel01Icon} />
            </Button>
          </DialogClose>
        </DialogHeader>
        <div className="flex flex-col px-6 pt-4 pb-6">
          {assistant ? (
            <>
              <label htmlFor={id} className="mb-2 text-label text-primary">
                {t("describe")}
              </label>
              <AiField
                state={state}
                takesFiles
                id={id}
                size="big"
                label={t("describe")}
                placeholder={t("example")}
                hint={t("hint")}
                draft={{ label: t("draft"), busyLabel: t("drafting") }}
                busy={busy}
                invalid={error !== null}
                describedBy={error ? `${id}-error` : undefined}
                onSend={(asked, files) => void draft(asked, files)}
                autoFocus
              />
              {error && (
                <p id={`${id}-error`} role="alert" className="mt-3 text-label font-normal text-status-declined-text">
                  {error}
                </p>
              )}
            </>
          ) : (
            <p className="text-body text-secondary">{t("without")}</p>
          )}
        </div>
        <DialogFooter className="shrink-0 border-t border-divider px-6 py-4 sm:justify-between">
          <Button type="button" variant="secondary" disabled={busy} onClick={onImport}>
            <Icon icon={Upload04Icon} size="sm" />
            {t("import")}
          </Button>
          <Button type="button" variant="secondary" loading={creating} disabled={busy} onClick={onScratch}>
            {t("scratch")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
