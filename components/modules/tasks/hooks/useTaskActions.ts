"use client";

import { useState } from "react";
import { daysBetween } from "@/lib/date";
import { useTranslations } from "next-intl";
import { whileSeen } from "@/lib/motion";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { ActionStatus } from "@/components/models/ActionStatus";
import { moveTaskDueAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import type { Task } from "@/models/lifecycle";
import { useTaskDates } from "../lib/taskDates";
import { useInvalidateTasks } from "@/lib/queryKeys/tasks";

/** The tick, the line through the words and a moment to see them, before the row leaves its list. */
const TICK_SEEN_MS = 950;

/**
 * What a card, a row and the task window do: done is held on the server with Undo (`TASK_COMPLETE`), as a delete is, so the card
 * leaves its column as soon as the tick has been seen; an admin's tick on somebody else's task takes the on-behalf path on the server. Moving a
 * date is direct.
 */
export const useTaskActions = (today: string | undefined) => {
  const t = useTranslations("tasks");
  const dates = useTaskDates();
  const invalidate = useInvalidateTasks();
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());

  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());

  const mark = (id: string, on: boolean, where = setBusy) =>
    where((now) => {
      const next = new Set(now);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  /** Resolves true once held; false when refused (shown by a card, or by the caller with `quiet`). */
  const complete = async (task: Task, options?: { documentId?: string | null; quiet?: boolean }): Promise<boolean> => {
    mark(task.id, true);
    // From its own window there is no row to look at.
    const seen = options?.quiet ? Promise.resolve() : whileSeen(TICK_SEEN_MS);
    if (!options?.quiet) mark(task.id, true, setTicked);
    try {
      return await holdWithUndo({
        kind: "TASK_COMPLETE",
        targetId: task.id,
        payload: { documentId: options?.documentId ?? null },
        message: t("toast.done"),
        invalidate: () => seen.then(invalidate),
        quietRefusal: options?.quiet,
      });
    } finally {
      mark(task.id, false, setTicked);
      mark(task.id, false);
    }
  };

  /** "Wed 25" for a day within a week of today, the full date otherwise. */
  const movedWord = (dueDate: string) => {
    const ahead = today ? daysBetween(today, dueDate) : Infinity;
    return ahead >= 0 && ahead < 7 ? dates.day(dueDate) : dates.due(dueDate);
  };

  const move = async (task: Task, dueDate: string): Promise<boolean> => {
    if (task.dueDate === dueDate) return true;
    mark(task.id, true);
    try {
      const res = await moveTaskDueAction({ id: task.id, dueDate });
      if (res.status !== ActionStatus.SUCCESS) {
        showActionError(res);
        return false;
      }
      showSuccess(t("toast.moved", { date: movedWord(dueDate) }));
      await invalidate();
      return true;
    } finally {
      mark(task.id, false);
    }
  };

  /** From the task's own window, which says a refusal itself. */
  const remove = (task: Task): Promise<boolean> =>
    holdWithUndo({ kind: "TASK_DELETE", targetId: task.id, message: t("toast.deleted"), invalidate, quietRefusal: true });

  return { complete, move, remove, busy, ticked, invalidate };
};
