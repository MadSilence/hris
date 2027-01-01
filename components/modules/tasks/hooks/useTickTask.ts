"use client";

import { useTranslations } from "next-intl";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { Task } from "@/models/lifecycle";
import { useInvalidateTasks } from "@/lib/queryKeys/tasks";

/** Ticks a task done, held on the server with Undo; the server already reads it as done, so re-reading the lists is enough. */
export const useTickTask = () => {
  const t = useTranslations("tasks");
  const invalidate = useInvalidateTasks();
  return (task: Task, back?: { onTakenBack: () => void; onSettled: () => void }): Promise<boolean> =>
    holdWithUndo({
      ...back,
      kind: "TASK_COMPLETE",
      targetId: task.id,
      // A task ticked in a list has nothing attached.
      payload: { documentId: null },
      message: t("toast.done"),
      invalidate,
    });
};
