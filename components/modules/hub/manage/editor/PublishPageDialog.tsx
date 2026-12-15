"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { cn } from "@/lib/cn";
import { dateToISO } from "@/lib/date";
import type { PublishRequest } from "@/models/hub";

export type PublishChoice = "KEEP" | "ASK_AGAIN";

/** The Agree by of a page that asks for agreement without a date of its own: 14 days from today. */
export const defaultAgreeBy = (today: Date = new Date()): string => {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14);
  return dateToISO(d);
};

/**
 * What Publish sends. A page has no versions on screen: a first publish asks its readers, and a later one keeps every
 * agreement unless the editor chose to ask everyone again — then the date to agree by starts afresh.
 */
export const buildPublishRequest = (input: {
  firstPublish: boolean;
  choice: PublishChoice | null;
  mustRead: boolean;
  draftAgreeBy: string | null;
  today?: Date;
}): PublishRequest => {
  const fresh = defaultAgreeBy(input.today);
  const own = input.mustRead ? (input.draftAgreeBy ?? fresh) : null;
  if (input.firstPublish) return { kind: "NEW_VERSION", whatChanged: [], agreeBy: own };
  if (input.choice === "ASK_AGAIN") return { kind: "NEW_VERSION", whatChanged: [], agreeBy: input.mustRead ? fresh : null };
  return { kind: "FIX", whatChanged: [], agreeBy: own };
};

/**
 * "Publish changes?" — asked only of a must-read page that people have agreed to: keep their agreements (a small fix)
 * or ask everyone to agree again. A failure keeps the window open: the draft is saved.
 */
export const PublishPageDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pageTitle: string;
  /** How many agreed; null while not known, and the line is left out. */
  agreedCount: number | null;
  onPublish: (choice: PublishChoice) => Promise<void>;
}> = ({ open, onOpenChange, pageTitle, agreedCount, onPublish }) => {
  const t = useTranslations("hub");
  const [choice, setChoice] = React.useState<PublishChoice>("KEEP");
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setChoice("KEEP");
    setFailed(false);
  }, [open]);

  const publish = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await onPublish(choice);
      onOpenChange(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const card = (value: PublishChoice, title: string, hint: string) => (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-tint border p-4",
        choice === value ? "border-accent-ring bg-accent-subtle" : "border-divider bg-card",
      )}
    >
      <RadioGroupItem value={value} className="mt-0.5" />
      <span className="flex flex-col gap-1">
        <span className="text-body font-medium text-primary">{title}</span>
        <span className="text-label font-normal text-secondary">{hint}</span>
      </span>
    </label>
  );

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent frame="simple">
        <DialogHeader>
          <DialogTitle>{t("editor.publishTitle")}</DialogTitle>
          <DialogDescription className={agreedCount === null ? "sr-only" : undefined}>
            {agreedCount === null ? t("editor.publishTitle") : t("editor.publishAgreed", { count: agreedCount, page: pageTitle })}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-5 flex flex-col gap-3">
          <RadioGroup
            value={choice}
            onValueChange={(v) => setChoice(v as PublishChoice)}
            className="flex flex-col gap-3"
            aria-label={t("editor.publishTitle")}
          >
            {card("KEEP", t("editor.smallFix"), t("editor.smallFixHint"))}
            {card("ASK_AGAIN", t("editor.askAgain"), t("editor.askAgainHint"))}
          </RadioGroup>
          {failed && (
            <InlineAlert
              tone="declined"
              title={t("editor.publishFailed")}
              action={
                <Button type="button" variant="secondary" size="sm" onClick={() => void publish()}>
                  {t("page.retry")}
                </Button>
              }
            />
          )}
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" disabled={busy} onClick={() => onOpenChange(false)}>
            {t("actions.cancel")}
          </Button>
          <Button type="button" loading={busy} loadingLabel={t("editor.publishing")} onClick={() => void publish()}>
            {t("editor.publish")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
