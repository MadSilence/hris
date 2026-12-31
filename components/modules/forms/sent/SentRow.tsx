"use client";

import { useTranslations } from "next-intl";
import { ArrowReloadHorizontalIcon, Calendar03Icon, Clock01Icon, Notification03Icon, ViewIcon, Cancel01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Progress } from "@/components/desact/progress";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { RowAction, RowActionDestructive, RowActionSeparator, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { cn } from "@/lib/cn";
import type { SendingRow } from "@/models/forms";
import { FormIconTile } from "../shared";
import { canRemind, isOpen, type SendingStatus } from "./sentRows";

/**
 * Who a sending went to, when it was not one named person: the whole company, the words the filters said, or — for
 * people picked by hand, whose sending stores no words — how many they were.
 */
const audienceWords = (row: SendingRow, t: ReturnType<typeof useTranslations<"forms">>) =>
  row.to === "EVERYONE" ? t("sent.to.everyone") : row.label?.trim() ? row.label : t("sent.to.people", { count: row.recipients });

/** One sending: the form, who it went to, how many answered, and where it stands. */
export function SentRow({
  row,
  name,
  status,
  formatDate,
  canEdit,
  onOpen,
  onRemind,
  onMoveDue,
  onReopen,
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
  onMoveDue: () => void;
  onReopen: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("forms");
  const percent = row.recipients > 0 ? Math.round((row.answered / row.recipients) * 100) : 0;

  return (
    <li
      data-row={row.id}
      role="link"
      tabIndex={0}
      aria-label={name}
      data-test="sent-row"
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
      }}
      className="grid h-16 cursor-pointer grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,306px)_minmax(0,1fr)_2rem] items-center gap-4 border-b border-divider px-2 last:border-b-0 hover:bg-row-hover"
    >
      <div className="flex min-w-0 items-center gap-3">
        <FormIconTile colour={row.look.colour} icon={row.look.icon} />
        <span className="truncate text-body font-semibold text-primary" title={name}>
          {name}
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-2 text-body text-secondary">
        {row.to === "PERSON" && row.person ? (
          <>
            <PersonAvatar name={row.person.name} avatarUrl={row.person.avatarUrl} size={24} />
            <span className="truncate">{row.person.name}</span>
          </>
        ) : row.to === "PERSON" ? (
          // The one person is gone from the company's people: the row still says it went to somebody.
          <span className="truncate">{t("sent.to.someone")}</span>
        ) : (
          <>
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-pill bg-subtle text-tertiary">
              <Icon icon={UserGroupIcon} size="sm" />
            </span>
            <span className="truncate">{audienceWords(row, t)}</span>
          </>
        )}
        {row.fromProcess && <span className="shrink-0 text-tertiary">· {t("sent.fromProcess")}</span>}
      </div>

      <div className="min-w-0 space-y-1.5">
        <div className="text-body">
          <span className="font-medium text-primary tabular-nums">{row.answered}</span>{" "}
          <span className="text-tertiary">{t("sent.answered", { count: row.recipients })}</span>
        </div>
        <Progress
          value={percent}
          className={cn("h-1", status.kind === "DONE" && "[&>*]:bg-status-approved-fill")}
          aria-hidden
        />
      </div>

      <div className="flex min-w-0 items-center justify-end gap-1.5 text-body">
        {status.kind === "DONE" && (
          <span className="font-medium text-status-approved-text">{t("sent.done")}</span>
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
          {canEdit && !isOpen(row) && (
            <RowAction icon={<Icon icon={ArrowReloadHorizontalIcon} size="sm" className="text-tertiary" />} onClick={onReopen}>
              {t("sent.menu.reopen")}
            </RowAction>
          )}
          {canEdit && isOpen(row) && (
            <>
              <RowAction icon={<Icon icon={Calendar03Icon} size="sm" className="text-tertiary" />} onClick={onMoveDue}>
                {t(row.dueOn ? "sent.menu.changeDue" : "sent.menu.setDue")}
              </RowAction>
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
