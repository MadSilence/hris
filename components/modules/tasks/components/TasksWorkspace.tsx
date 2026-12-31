"use client";

import * as React from "react";
import { isOneTick, type Task } from "@/models/lifecycle";
import { useTaskActions } from "../hooks/useTaskActions";
import { TaskBoard } from "./TaskBoard";
import type { TaskWho } from "./TaskCard";
import { TaskDialog } from "./TaskDialog";

/** The board with its task window, Undo-held ticks and date moves. Shared by the profile's Tasks tab and the Tasks page. */
export const TasksWorkspace: React.FC<{
  tasks: Task[];
  today: string;
  who: TaskWho;
  viewerId: string | null | undefined;
  endLine: string;
  emptyComingUp?: string | null;
  /** The filters the tasks were read by. */
  view: string;
  /** The task a link asked to open. */
  openFirst?: string | null;
}> = ({ tasks, today, who, viewerId, endLine, emptyComingUp, view, openFirst = null }) => {
  const actions = useTaskActions(today);
  const [openId, setOpenId] = React.useState<string | null>(openFirst);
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
        ticked={actions.ticked}
        view={view}
        onOpen={(task) => setOpenId(task.id)}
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
        onMoveDue={actions.move}
        onDelete={actions.remove}
      />
    </>
  );
};
