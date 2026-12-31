"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon, Alert02Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import { CARD_FRAME } from "./cardFrame";

/** "Drafted by AI — review …" over everything the person still has to check. */
export const DraftedLabel: React.FC<{ text: string }> = ({ text }) => (
  <span className="flex items-center gap-1.5 text-hint text-tertiary">
    <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />
    {text}
  </span>
);

type DraftCardProps = {
  slot: string;
  title: string;
  /** Before the title: the thing's own icon tile. */
  tile?: React.ReactNode;
  /** After the title: its kind as a word, or a badge of the caller's own. */
  kind?: React.ReactNode;
  /** The line over the card, where the usual one does not fit. */
  drafted?: string;
  opening?: boolean;
  /** Why opening did not work. */
  failure?: string;
  onDismiss: () => void;
  onOpen: () => void;
  /** Once it exists: where it stands, and the way back to it in place of Dismiss and Open in editor. */
  opened?: { status: React.ReactNode; onOpen: () => void } | null;
  children: React.ReactNode;
};

/** The frame of something drafted in the chat: its name and kind, what it holds, Dismiss and the way to its editor. */
export const DraftCard: React.FC<DraftCardProps> = ({
  slot, title, tile, kind, drafted, opening = false, failure, onDismiss, onOpen, opened, children,
}) => {
  const t = useTranslations("assistant.draftCard");
  return (
    <div data-slot={slot} className={cn("flex w-full max-w-[480px] flex-col gap-3 px-[18px] pt-4 pb-3.5", CARD_FRAME)}>
      {!opened && <DraftedLabel text={drafted ?? t("drafted")} />}
      <span className="flex min-w-0 items-center gap-2">
        {tile}
        <span className="truncate text-card-title text-primary">{title}</span>
        {typeof kind === "string" ? <Badge className="rounded-pill bg-status-approved-bg text-status-approved-text">{kind}</Badge> : kind}
        {!opened && <StatusBadge status="draft" label={t("draft")} />}
      </span>
      {children}
      {failure && (
        <p role="alert" className="flex items-start gap-2 text-label font-normal text-secondary">
          <Icon icon={Alert02Icon} size="sm" className="mt-px shrink-0 text-tertiary" />
          {failure}
        </p>
      )}
      <div className="mt-1 flex items-center gap-3">
        {opened ? (
          <>
            {opened.status}
            <Button type="button" variant="secondary" size="sm" className="ml-auto" onClick={opened.onOpen}>
              {t("open")}
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="secondary" size="sm" disabled={opening} onClick={onDismiss}>
              {t("dismiss")}
            </Button>
            <Button type="button" size="sm" className="ml-auto" loading={opening} loadingLabel={t("opening")} onClick={onOpen}>
              {t("openInEditor")}
              <Icon icon={ArrowRight02Icon} size="sm" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export const DismissedDraft: React.FC<{ name: string }> = ({ name }) => {
  const t = useTranslations("assistant.draftCard");
  return <p className="text-hint text-tertiary">{t("dismissed", { name })}</p>;
};
