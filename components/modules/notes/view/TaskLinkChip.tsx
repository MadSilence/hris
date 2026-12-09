"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, CheckmarkSquare02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import type { NoteTaskLink } from "@/models/notes";

/**
 * The task a note was made into: "Task for {name} · due {date}"; done, a tick and the whole chip grey. It opens the
 * Tasks page: there is no page for one task yet.
 */
export const TaskLinkChip: React.FC<{ task: NoteTaskLink }> = ({ task }) => {
  const t = useTranslations("notes");
  const dates = useShortDates();
  const name = task.assigneeName ?? "";
  const label = task.done
    ? t("task.linkDone", { name })
    : task.dueDate
      ? t("task.link", { name, date: dates.date(task.dueDate, { weekday: true }) })
      : t("task.linkNoDue", { name });
  return (
    <Link
      href="/tasks"
      aria-label={`${t("task.linkLabel")}: ${label}`}
      className={cn(
        "mt-1.5 inline-flex h-6 max-w-full items-center gap-1.5 rounded-pill bg-card px-2.5 text-hint font-medium no-underline ring-1 ring-field ring-inset",
        task.done ? "text-tertiary" : "text-secondary hover:bg-subtle",
      )}
    >
      <Icon icon={task.done ? Tick02Icon : CheckmarkSquare02Icon} size="sm" className="size-3.5 flex-none" />
      <span className="truncate">{label}</span>
      {!task.done && <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5 flex-none" />}
    </Link>
  );
};
