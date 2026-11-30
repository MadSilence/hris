"use client";

import * as React from "react";
import type { Task } from "@/models/lifecycle";
import { useTaskActions } from "../hooks/useTaskActions";
import { TaskBoard } from "./TaskBoard";
import type { TaskWho } from "./TaskCard";
import { TaskDialog } from "./TaskDialog";
import { isOneTick } from "./TaskPieces";

/** How long a card just added keeps its accent ring (TM2). */
export const JUST_ADDED_MS = 2400;

/** The id of a card just added, for a moment — set it when the window answers with the new task's id. */
export const useJustAdded = () => {
  const [id, setId] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => setId(null), JUST_ADDED_MS);
    return () => clearTimeout(timer);
  }, [id]);
  return [id, setId] as const;
};

/**
 * The board with its window: the columns and Coming up, the task window over them, the tick held with Undo and the
 * date moves. Shared by the profile's Tasks tab and the Tasks page, which differ only in their bar, their words and
 * whom a card names.
 */
export const TasksWorkspace: React.FC<{
  tasks: Task[];
  today: string;
  who: TaskWho;
  viewerId: string | null | undefined;
  endLine: string;
  emptyComingUp?: string | null;
  justAdded: string | null;
}> = ({ tasks, today, who, viewerId, endLine, emptyComingUp, justAdded }) => {
  const actions = useTaskActions(today);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const open = openId ? tasks.find((task) => task.id === openId) ?? null : null;

  return (
    <>
      <TaskBoard
        tasks={tasks}
        today={today}
        who={who}
        endLine={endLine}
        emptyComingUp={emptyComingUp}
        busy={actions.busy}
        justAdded={justAdded}
        onOpen={(task) => setOpenId(task.id)}
        // One tick closes a plain to-do; anything with something to fill, attach or answer opens its window.
        onTick={(task) => (isOneTick(task) ? void actions.complete(task) : setOpenId(task.id))}
        onMove={(task, dueDate) => void actions.move(task, dueDate)}
      />
      <TaskDialog
        task={open}
        today={today}
        viewerId={viewerId}
        onClose={() => setOpenId(null)}
        onComplete={(task, documentId) => actions.complete(task, { documentId, quiet: true })}
        onChanged={actions.invalidate}
        onOpenTask={(id) => tasks.some((task) => task.id === id) && setOpenId(id)}
      />
    </>
  );
};
