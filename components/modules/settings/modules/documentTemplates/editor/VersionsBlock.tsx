"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download04Icon, UndoIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { RowAction, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { cn } from "@/lib/cn";
import type { TemplateVersion } from "@/models/documentTemplates";
import { useTemplateVersions, useVersionDates } from "../hooks";

const ENTRY = "relative rounded-tint outline-none";

/** The draft, then every published version, the newest first. */
export const VersionsBlock: React.FC<{
  id: string;
  live: number | null;
  ahead: boolean;
  opened: number | null;
  onOpen: (version: TemplateVersion | null) => void;
  onUse?: (version: TemplateVersion) => void;
  onDownload: (version: TemplateVersion) => void;
}> = ({ id, live, ahead, opened, onOpen, onUse, onDownload }) => {
  const t = useTranslations("documentTemplates.versions");
  const versions = useTemplateVersions(id, true);
  const list = versions.data ?? [];
  const when = useVersionDates(list);

  if (versions.error && !versions.data) {
    return <ErrorState error={versions.error} title={t("error")} onRetry={() => void versions.refetch()} />;
  }
  return (
    <div className="-mx-1 flex flex-col">
      <div className={cn(ENTRY, opened === null && "bg-accent-subtle")}>
        <button
          type="button"
          aria-current={opened === null}
          onClick={() => onOpen(null)}
          className="flex w-full flex-col items-start gap-0.5 rounded-tint px-3 py-3 text-left outline-none focus-visible:shadow-focus"
        >
          <span className="text-body font-medium text-primary">{t("draft")}</span>
          <span className="text-label font-normal text-secondary">{ahead ? t("draftChanged") : t("draftSame")}</span>
        </button>
      </div>
      {versions.isLoading && [0, 1].map((i) => <Skeleton key={i} className="mt-2 h-20 w-full rounded-tint" />)}
      {list.map((version) => {
        const on = opened === version.number;
        return (
          <div key={version.number} className={cn(ENTRY, on ? "bg-accent-subtle" : "border-t border-divider")}>
            <button
              type="button"
              aria-current={on}
              onClick={() => onOpen(version)}
              className="flex w-full flex-col items-start gap-0.5 rounded-tint px-3 py-3 text-left outline-none focus-visible:shadow-focus"
            >
              <span className="flex items-center gap-2 pr-8 text-body font-medium text-primary">
                {when(version)}
                {version.number === live && (
                  <span className="inline-flex h-5 items-center rounded-pill bg-status-approved-bg px-2 text-hint font-medium text-status-approved-text">{t("live")}</span>
                )}
              </span>
              {(version.note || version.number === 1) && (
                <span className="text-label font-normal break-words text-secondary">{version.note || t("first")}</span>
              )}
              {version.publishedByName && (
                <span className="mt-1.5 flex max-w-full items-center gap-2 text-label font-normal text-tertiary">
                  <PersonAvatar name={version.publishedByName} size={24} />
                  <span className="truncate">{version.publishedByName}</span>
                </span>
              )}
            </button>
            <span className="absolute top-2 right-2">
              <RowActionsMenu label={t("actions")}>
                {onUse && (
                  <RowAction icon={<Icon icon={UndoIcon} size="sm" />} onClick={() => onUse(version)}>
                    {t("use")}
                  </RowAction>
                )}
                <RowAction icon={<Icon icon={Download04Icon} size="sm" />} onClick={() => onDownload(version)}>
                  {t("download")}
                </RowAction>
              </RowActionsMenu>
            </span>
          </div>
        );
      })}
    </div>
  );
};
