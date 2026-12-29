"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon, Alert02Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { StatusBadge } from "@/components/ui/StatusBadge";

/** The frame of something drafted in the chat: its name and kind, what it holds, Dismiss and the way to its editor. */
export const DraftCard: React.FC<{
  slot: string;
  title: string;
  kind: string;
  opening?: boolean;
  /** Why opening did not work. */
  failure?: string;
  onDismiss: () => void;
  onOpen: () => void;
  children: React.ReactNode;
}> = ({ slot, title, kind, opening = false, failure, onDismiss, onOpen, children }) => {
  const t = useTranslations("assistant.draftCard");
  return (
    <div data-slot={slot} className="flex w-full max-w-[480px] flex-col gap-3 rounded-card bg-card px-[18px] pt-4 pb-3.5 shadow-card">
      <span className="flex items-center gap-1.5 text-hint text-tertiary">
        <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />
        {t("drafted")}
      </span>
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate text-card-title text-primary">{title}</span>
        <Badge className="rounded-pill bg-status-approved-bg text-status-approved-text">{kind}</Badge>
        <StatusBadge status="draft" label={t("draft")} />
      </span>
      {children}
      {failure && (
        <p className="flex items-start gap-2 text-label font-normal text-secondary">
          <Icon icon={Alert02Icon} size="sm" className="mt-px shrink-0 text-tertiary" />
          {failure}
        </p>
      )}
      <div className="mt-1 flex items-center gap-3">
        <Button type="button" variant="secondary" size="sm" disabled={opening} onClick={onDismiss}>
          {t("dismiss")}
        </Button>
        <Button type="button" size="sm" className="ml-auto" loading={opening} loadingLabel={t("opening")} onClick={onOpen}>
          {t("openInEditor")}
          <Icon icon={ArrowRight02Icon} size="sm" />
        </Button>
      </div>
    </div>
  );
};

export const DismissedDraft: React.FC<{ name: string }> = ({ name }) => {
  const t = useTranslations("assistant.draftCard");
  return <p className="text-hint text-tertiary">{t("dismissed", { name })}</p>;
};
