"use client";

import { PersonName } from "@/components/ui/PersonName";
import { useTranslations } from "next-intl";
import { Alert02Icon, Link01Icon, UserEdit01Icon } from "@hugeicons/core-free-icons";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { useTaskDates } from "@/components/modules/tasks/lib/taskDates";
import { PhaseCard, PhaseCardChip, PhaseGrid, usePhaseColumns, type PhaseCardState } from "@/components/modules/lifecycle/shared/phaseGrid";
import { assigneeKindText } from "@/components/modules/lifecycle/i18n";
import type { Process, Task } from "@/models/lifecycle";
import { cn } from "@/lib/cn";
import { boardRows, isOnLinkPage, isOverdue, type BoardRow } from "./boardRows";

/** The process's tasks on the phase grid: a row per person, a card per task; a card opens the task window. */
export function ProcessBoard({
  process,
  today,
  onOpen,
}: {
  process: Process;
  today: string;
  onOpen: (task: Task) => void;
}) {
  const t = useTranslations("lifecycle");
  const dates = useTaskDates();
  const columns = usePhaseColumns(process.type);
  const rows = boardRows(process);

  const roleText = (row: BoardRow): string | null =>
    row.role === "OTHER" ? null : assigneeKindText(t, row.role, process.type);

  const card = (task: Task) => {
    const late = isOverdue(task, today);
    const state: PhaseCardState =
      task.status === "DONE" ? "done" : task.status === "CANCELLED" ? "canceled" : late ? "late" : "open";
    const date = task.dueDate ? dates.card(task.dueDate) : null;
    const meta =
      task.status === "CANCELLED"
        ? t("process.card.canceled")
        : late && date
          ? t("process.card.overdue", { date })
          : date;
    const pick = Boolean(task.assignee?.left || task.assignee?.blocked) && (task.status === "OPEN" || task.status === "WAITING") && process.capabilities.canReassign;
    const onLink = isOnLinkPage(process, task);
    return (
      <PhaseCard
        key={task.id}
        title={task.title}
        meta={meta}
        state={state}
        onOpen={() => onOpen(task)}
        chips={
          onLink || pick || task.sendProblem ? (
            <>
              {onLink && <PhaseCardChip icon={Link01Icon} tone="link">{t("process.card.onLinkPage")}</PhaseCardChip>}
              {pick && <PhaseCardChip icon={UserEdit01Icon} tone="attention">{t("process.card.pickWho")}</PhaseCardChip>}
              {task.sendProblem && (
                <PhaseCardChip icon={Alert02Icon} tone="attention">
                  {task.kind === "SIGN" ? t("process.card.notSent") : t("process.card.noForm")}
                </PhaseCardChip>
              )}
            </>
          ) : null
        }
      />
    );
  };

  return (
    <PhaseGrid
      tone={process.type}
      ariaLabel={t("process.boardLabel")}
      columns={columns}
      rows={rows.map((row) => {
        const role = roleText(row);
        const sub = !row.left
          ? row.blocked
            ? role
              ? t("process.row.roleBlocked", { role })
              : t("process.row.blocked")
            : role
          : row.leftOn
            ? role
              ? t("process.row.roleLeft", { role, date: dates.due(row.leftOn) })
              : t("process.row.left", { date: dates.due(row.leftOn) })
            : role
              ? t("process.row.roleLeftUndated", { role })
              : t("process.row.leftUndated");
        return {
          key: row.key,
          head: (
            <>
              <PersonAvatar name={row.person?.name ?? ""} avatarUrl={row.person?.avatarUrl ?? null} size={28} />
              <span className="flex min-w-0 flex-col">
                <PersonName id={row.person?.id} className={cn("truncate text-body font-semibold", row.left ? "text-tertiary" : "text-primary")}>
                  {row.person?.name ?? t("process.row.nobody")}
                </PersonName>
                {sub && <span className="truncate text-hint text-tertiary">{sub}</span>}
              </span>
            </>
          ),
          cells: Object.fromEntries(Object.entries(row.cells).map(([phase, tasks]) => [phase, tasks?.map(card)])),
        };
      })}
    />
  );
}
