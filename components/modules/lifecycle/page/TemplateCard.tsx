"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  Alert02Icon, Archive02Icon, ArchiveArrowUpIcon, Calendar03Icon, CheckListIcon, Copy01Icon, Delete02Icon,
  PencilEdit02Icon, UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { TruncatedText } from "@/components/ui/DataTable";
import { useShortDates } from "@/lib/date";
import type { TemplateSummary } from "@/models/lifecycle";
import { useTemplateWords } from "./templateWords";
import { useHint } from "@/components/modules/hints";

/** Where a template opens: the editor, under Lifecycle. */
export const templateEditorHref = (id: string) => `/processes/templates/${id}`;

/** What a template's ⋯ offers, by whether it was ever used and whether it is archived. */
export type TemplateMenuItem = "edit" | "duplicate" | "archive" | "unarchive" | "delete";

export const templateMenu = (template: Pick<TemplateSummary, "archivedAt" | "deletable">, can: { edit: boolean; manage: boolean }): TemplateMenuItem[] => {
  const items: TemplateMenuItem[] = [];
  if (template.archivedAt) {
    if (can.manage) items.push("unarchive");
    if (can.edit) items.push("duplicate");
  } else {
    if (can.edit) items.push("edit", "duplicate");
    if (can.manage) items.push("archive");
  }
  if (can.manage && template.deletable) items.push("delete");
  // One action is no menu: the card itself opens the editor.
  return items.length > 1 ? items : [];
};

const Line: React.FC<{ icon: IconSvgElement; text: string }> = ({ icon, text }) => (
  <span className="flex min-w-0 items-center gap-2 text-label font-normal text-secondary">
    <Icon icon={icon} size="sm" className="shrink-0 text-tertiary" />
    <TruncatedText text={text} />
  </span>
);

/**
 * A template: its name and line, the tasks, the span they cover, who does them, then how much it is used. The card
 * opens the editor; ⋯ holds the rest.
 */
export const TemplateCard: React.FC<{
  template: TemplateSummary;
  can: { edit: boolean; manage: boolean };
  onPick: (item: TemplateMenuItem, template: TemplateSummary) => void;
  /** The one to begin with, for somebody who has started nothing yet. */
  first?: boolean;
}> = ({ template, can, onPick, first = false }) => {
  const hint = useHint("ready-template", first, { of: template.id });
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const words = useTemplateWords();
  const menu = templateMenu(template, can);
  const span = words.span(template.type, template.dayOffsets ?? []);
  const who = words.assignees(template.type, template.assignees ?? []);
  const ongoing = template.ongoingCount ?? 0;
  const finished = template.finishedCount ?? 0;
  const usage = ongoing > 0
    ? t("lifecyclePage.templateCard.usedOngoing", { count: ongoing })
    : finished > 0
      ? t("lifecyclePage.templateCard.usedFinished", { count: finished })
      : template.archivedAt
        ? t("lifecyclePage.templateCard.notUsed")
        : template.readyMade
          ? t("lifecyclePage.templateCard.readyMade")
          : t("lifecyclePage.templateCard.notUsedYet");
  const stamp = template.archivedAt
    ? t("lifecyclePage.templateCard.archived", { date: dates.date(template.archivedAt, { weekday: true }) })
    : t("lifecyclePage.templateCard.updated", { date: dates.date(template.updatedAt, { weekday: true }) });

  const icon = (glyph: IconSvgElement) => <Icon icon={glyph} size="sm" />;

  return (
    <div data-test="template-card" data-row={template.id} {...hint} className="relative flex flex-col gap-3 rounded-card border border-divider bg-card p-4 shadow-card transition-colors duration-(--duration-hover) hover:border-strong">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link
            href={templateEditorHref(template.id)}
            className="truncate text-card-title text-primary no-underline after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:shadow-focus"
          >
            {template.name}
          </Link>
          {template.description ? <TruncatedText className="text-label font-normal text-secondary" text={template.description} /> : null}
        </div>
        {menu.length > 0 ? (
          <div className="relative z-10 -mt-1 -mr-1">
            <RowActionsMenu label={t("shared.templateActions")}>
              {menu.includes("unarchive") ? <RowAction icon={icon(ArchiveArrowUpIcon)} onClick={() => onPick("unarchive", template)}>{t("shared.unarchive")}</RowAction> : null}
              {menu.includes("edit") ? <RowAction icon={icon(PencilEdit02Icon)} onClick={() => onPick("edit", template)}>{tCommon("actions.edit")}</RowAction> : null}
              {menu.includes("duplicate") ? <RowAction icon={icon(Copy01Icon)} onClick={() => onPick("duplicate", template)}>{tCommon("actions.duplicate")}</RowAction> : null}
              {menu.includes("archive") ? <RowAction icon={icon(Archive02Icon)} onClick={() => onPick("archive", template)}>{tCommon("actions.archive")}</RowAction> : null}
              {menu.includes("delete") ? <RowActionDestructive icon={icon(Delete02Icon)} onClick={() => onPick("delete", template)}>{tCommon("actions.delete")}</RowActionDestructive> : null}
            </RowActionsMenu>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Line icon={CheckListIcon} text={t("shared.taskCount", { count: template.taskCount })} />
        {span ? <Line icon={Calendar03Icon} text={span} /> : null}
        {who ? <Line icon={UserGroupIcon} text={who} /> : null}
      </div>

      {template.hasProblems ? (
        <span className="flex items-center gap-1.5 text-hint text-status-pending-text">
          <Icon icon={Alert02Icon} className="size-3.5 text-status-pending-icon" />
          {t("templates.hasProblems")}
        </span>
      ) : null}

      <div className="flex items-center justify-between gap-4 border-t border-divider pt-3 text-hint text-tertiary">
        <span className="truncate">{usage}</span>
        <span className="shrink-0">{stamp}</span>
      </div>
    </div>
  );
};
