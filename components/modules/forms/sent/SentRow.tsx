"use client";

import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon, Clock01Icon, Notification03Icon, ViewIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Progress } from "@/components/desact/progress";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import { RowAction, RowActionDestructive, RowActionSeparator, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { cn } from "@/lib/cn";
import type { SendingRow } from "@/models/forms";
import { FormIconTile } from "../shared";
import { canRemind, isOpen, type SendingStatus } from "./sentRows";

/** One sending: the form, who it went to, how many answered, and where it stands. */
export function SentRow({
  row,
  name,
  status,
  formatDate,
  canEdit,
  onOpen,
  onRemind,
  onClose,
}: {
  row: SendingRow;
  /** The sending's name as the list shows it — with its month when the form went out more than once. */
  name: string;
  status: SendingStatus;
  formatDate: (iso: string, weekday?: boolean) => string;
  canEdit: boolean;
  onOpen: () => void;
  onRemind: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("forms");
  const percent = row.recipients > 0 ? Math.round((row.answered / row.recipients) * 100) : 0;

  return (
    <li
      role="link"
      tabIndex={0}
      aria-label={name}
      data-test="sent-row"
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
      }}
      className="grid cursor-pointer grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1fr)_2rem] items-center gap-4 border-b border-divider px-2 py-3 last:border-b-0 hover:bg-row-hover"
    >
      <div className="flex min-w-0 items-center gap-3">
        <FormIconTile colour={row.look.colour} icon={row.look.icon} size="sm" />
        <span className="truncate text-body font-medium text-primary" title={name}>
          {name}
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-2 text-body text-secondary">
        {row.to === "PERSON" && row.person ? (
          <>
            <PersonAvatar name={row.person.name} avatarUrl={row.person.avatarUrl} size={24} />
            <span className="truncate">{row.person.name}</span>
          </>
        ) : (
          <span className="truncate">{row.to === "EVERYONE" ? t("sent.to.everyone") : (row.label ?? "")}</span>
        )}
        {row.fromProcess && <span className="shrink-0 text-tertiary">· {t("sent.fromProcess")}</span>}
      </div>

      <div className="min-w-0 space-y-1.5">
        <div className="text-body">
          <span className="font-medium text-primary tabular-nums">{row.answered}</span>{" "}
          <span className="text-tertiary">{t("sent.answered", { count: row.recipients })}</span>
        </div>
        <Progress value={percent} className="h-1" aria-hidden />
      </div>

      <div className="flex min-w-0 items-center justify-end gap-1.5 text-body">
        {status.kind === "DONE" && (
          <span className="inline-flex items-center gap-1 text-status-approved-text">
            <Icon icon={CheckmarkCircle02Icon} size="sm" />
            {t("sent.done")}
          </span>
        )}
        {status.kind === "CLOSED" && <span className="text-tertiary">{t("sent.closedOn", { date: formatDate(status.on) })}</span>}
        {status.kind === "DUE" && (
          <span className={cn("inline-flex items-center gap-1", status.soon ? "text-status-pending-text" : "text-secondary")}>
            {status.soon && <Icon icon={Clock01Icon} size="sm" />}
            {t("sent.due", { date: formatDate(status.on, true) })}
          </span>
        )}
      </div>

      <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
        <RowActionsMenu label={t("sent.menu.label", { name })}>
          <RowAction icon={<Icon icon={ViewIcon} size="sm" className="text-tertiary" />} onClick={onOpen}>
            {t("sent.menu.seeAnswers")}
          </RowAction>
          {canEdit && canRemind(row) && (
            <RowAction icon={<Icon icon={Notification03Icon} size="sm" className="text-tertiary" />} onClick={onRemind}>
              {t("sent.menu.remind", { count: row.remindable })}
            </RowAction>
          )}
          {canEdit && isOpen(row) && (
            <>
              <RowActionSeparator />
              <RowActionDestructive icon={<Icon icon={Cancel01Icon} size="sm" />} onClick={onClose}>
                {t("sent.menu.close")}
              </RowActionDestructive>
            </>
          )}
        </RowActionsMenu>
      </div>
    </li>
  );
}
