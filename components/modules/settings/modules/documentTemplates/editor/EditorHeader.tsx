"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Archive02Icon, Copy01Icon, Delete02Icon, Download04Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import SettingsTrail from "@/components/layout/SettingsTrail";
import { ArchivedPill, UnarchiveButton } from "@/components/modules/settings/shared/ArchivedItems";
import { InlineRename } from "@/components/ui/InlineRename";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { isoToday, momentDay, useShortDates } from "@/lib/date";
import type { DocumentTemplate } from "@/models/documentTemplates";
import { TEMPLATES_HREF } from "../shared";

/** The name, what can be done with the template, and how it stands. */
export const EditorHeader: React.FC<{
  name: string;
  template: DocumentTemplate;
  ahead: boolean;
  saving: "saved" | "saving" | "notSaved";
  busy: "publish" | "preview" | null;
  onRename: (name: string) => Promise<boolean>;
  onPreview: () => void;
  onPublish: () => void;
  onDuplicate: () => void;
  onDownload: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onUnarchive: () => void;
  unarchiving: boolean;
}> = ({ name, template, ahead, saving, busy, onRename, onPreview, onPublish, onDuplicate, onDownload, onArchive, onDelete, onUnarchive, unarchiving }) => {
  const t = useTranslations("documentTemplates");
  const dates = useShortDates();
  const { published, archivedAt } = template;
  const save = t(`header.${saving}`);
  const state = !published
    ? t("header.draft", { save })
    : ahead || saving !== "saved"
      ? t("header.changed", { save })
      : momentDay(published.at) === isoToday()
        ? t("header.publishedToday")
        : t("header.publishedOn", { date: dates.date(published.at) });

  return (
    <header className="shrink-0">
      <SettingsTrail steps={[{ label: t("title"), href: TEMPLATES_HREF }]} current={name} />
      <div className="mt-1.5 flex min-h-10 items-center gap-2 max-md:flex-wrap">
        <h1 className="min-w-0 font-heading text-page-title-lg text-primary" title={name}>
          <InlineRename key={name} name={name} onRename={archivedAt ? undefined : onRename} className="block max-w-full truncate" />
        </h1>
        {archivedAt ? (
          <>
            <ArchivedPill item={template} />
            <div className="ml-auto">
              <UnarchiveButton onClick={onUnarchive} busy={unarchiving} />
            </div>
          </>
        ) : (
          <>
            <RowActionsMenu label={t("header.more")} align="start">
              <RowAction icon={<Icon icon={Copy01Icon} size="sm" />} onClick={onDuplicate}>
                {t("header.duplicate")}
              </RowAction>
              <RowAction icon={<Icon icon={Download04Icon} size="sm" />} onClick={onDownload}>
                {t("header.download")}
              </RowAction>
              <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={onArchive}>
                {t("header.archive")}
              </RowAction>
              <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={onDelete}>
                {t("header.delete")}
              </RowActionDestructive>
            </RowActionsMenu>
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <span role="status" className="mr-1 text-label font-normal text-tertiary">
                {state}
              </span>
              <Button type="button" variant="secondary" loading={busy === "preview"} onClick={onPreview}>
                {t("header.preview")}
              </Button>
              {(ahead || !published) && (
                <Button type="button" loading={busy === "publish"} onClick={onPublish}>
                  {published ? t("header.publishChanges") : t("header.publish")}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
};
