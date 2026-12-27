"use client";

import * as React from "react";
import { momentDay } from "@/lib/date";
import { useTranslations } from "next-intl";
import { Copy01Icon, Link01Icon, LinkSquare02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { useTaskDates } from "@/components/modules/tasks/lib/taskDates";
import { pronounSelect } from "@/models/user/pronouns";
import type { ProcessLink } from "@/models/lifecycle";

const IconButton: React.FC<{ label: string; icon: React.ComponentProps<typeof Icon>["icon"]; onClick: () => void }> = ({ label, icon, onClick }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="grid size-7 place-items-center rounded-control text-secondary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus"
      >
        <Icon icon={icon} size="sm" />
      </button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

/**
 * While the new person has no account: their tasks before day 1 are on a page behind a link — when it was sent and
 * first opened, and two buttons: open it as they see it, copy a fresh link.
 */
export function ProcessLinkLine({
  link,
  firstName,
  pronouns,
  onOpen,
  onCopy,
}: {
  link: ProcessLink;
  firstName: string;
  pronouns: string | null | undefined;
  onOpen: () => void;
  /** Absent for a reader who may not hand the link over. */
  onCopy?: () => void;
}) {
  const t = useTranslations("lifecycle");
  const dates = useTaskDates();
  const dot = <span aria-hidden className="text-disabled">·</span>;
  return (
    <div className="flex flex-wrap items-center gap-2 text-label text-secondary" data-test="link-line">
      <Icon icon={Link01Icon} size="sm" className="size-3.5 text-link-page-text" />
      <span>{t("process.link.line", { name: firstName, pronoun: pronounSelect(pronouns) })}</span>
      {link.sentAt && (
        <>
          {dot}
          <span className="text-tertiary">{t("process.link.sent", { date: dates.due(momentDay(link.sentAt)) })}</span>
        </>
      )}
      {dot}
      <span className="text-tertiary">
        {link.openedAt ? t("process.link.opened", { date: dates.due(momentDay(link.openedAt)) }) : t("process.link.notOpened")}
      </span>
      <span className="flex items-center gap-0.5">
        <IconButton label={t("process.link.open")} icon={LinkSquare02Icon} onClick={onOpen} />
        {onCopy && <IconButton label={t("process.link.copy")} icon={Copy01Icon} onClick={onCopy} />}
      </span>
    </div>
  );
}
