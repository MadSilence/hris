"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { useInvalidateTasks, usePersonCompletedTasks, usePersonTasks } from "../hooks/useTasksQueries";
import { useKeepPicked } from "../hooks/useKeepPicked";
import { AddTaskDialog, type AddTaskPerson } from "./AddTaskDialog";
import { CompletedTrail, CompletedView } from "./CompletedView";
import { PeopleFilter } from "./PeopleFilter";
import { ProcessLine } from "./ProcessLine";
import { TaskBoardSkeleton } from "./TaskBoard";
import { firstNameOf } from "./TaskPieces";
import { TasksWorkspace, useJustAdded } from "./TasksWorkspace";

/** The bar's right end: Completed (secondary, the tick) · Add task (primary), 8 apart. */
export const BarActions: React.FC<{ onCompleted: () => void; onAdd?: () => void }> = ({ onCompleted, onAdd }) => {
  const t = useTranslations("tasks");
  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <Button type="button" variant="secondary" glyph="complete" onClick={onCompleted}>
        {t("bar.completed")}
      </Button>
      {onAdd && (
        <Button type="button" glyph="add" onClick={onAdd}>
          {t("bar.addTask")}
        </Button>
      )}
    </div>
  );
};

/**
 * The profile's Tasks tab (hris/design/screens/profile-tasks; LIFECYCLE_PROCESSES.md § 4.12): what is still to do
 * **about this person**, whoever does it. Process lines for whoever may see the person's processes; the bar — "All
 * tasks 11" · Assignee, or "Your tasks 3" on one's own profile without the right (TG05) — with Completed and Add
 * task; the four columns and Coming up; Completed as a sub-view with a trail, like Documents › Trash.
 */
export const ProfileTasksTab: React.FC<{ userId: string }> = ({ userId }) => {
  const t = useTranslations("tasks");
  const { data: person } = useUser(userId);
  const { user: viewer } = useCurrentUser();
  const [assignee, setAssignee] = React.useState<string | null>(null);
  const [showCompleted, setShowCompleted] = React.useState(false);
  const [adding, setAdding] = React.useState(false);
  const [justAdded, setJustAdded] = useJustAdded();
  const query = usePersonTasks(userId, assignee);
  const invalidate = useInvalidateTasks();
  const completed = usePersonCompletedTasks(userId, assignee, showCompleted);
  const data = query.data;
  const assignees = useKeepPicked(data?.assignees, assignee);

  const personFirst = person?.firstName ?? "";
  const personName = person ? `${person.firstName ?? ""} ${person.lastName ?? ""}`.trim() : "";
  const viewerPerson: AddTaskPerson | null = viewer
    ? { id: viewer.id, name: `${viewer.firstName ?? ""} ${viewer.lastName ?? ""}`.trim(), firstName: viewer.firstName, avatarUrl: viewer.avatarUrl }
    : null;
  const subject: AddTaskPerson | null = person ? { id: userId, name: personName, firstName: person.firstName, avatarUrl: person.avatarUrl } : null;

  if (showCompleted) {
    return (
      <div className="flex w-full max-w-[1360px] flex-col gap-5 pt-1">
        <CompletedTrail parent={t("bar.allTasks")} count={data?.completedCount ?? null} onBack={() => setShowCompleted(false)} />
        <CompletedView today={data?.today} columns={["doneBy"]} query={completed} />
      </div>
    );
  }

  const sees = data?.viewer.seesProcesses ?? false;
  const canAdd = data?.viewer.canAdd ?? false;
  const own = data?.viewer.assigneeLocked ?? false;
  const empty = data !== undefined && data.total === 0 && assignee === null;
  const pickedAssignee = assignee ? assignees.find((a) => a.id === assignee) : undefined;

  const bar = (
    <div className="flex min-h-9 flex-wrap items-center gap-2.5">
      {!empty && (
        <>
          <span className="flex items-baseline gap-1.5 text-body font-semibold text-primary">
            {sees || query.isLoading ? t("bar.allTasks") : t("bar.yourTasks")}
            {data && <span className="text-label font-normal text-tertiary">{data.total}</span>}
          </span>
          {data && sees && (
            <>
              <span aria-hidden className="mx-1.5 h-3.5 w-px bg-[var(--border-field)]" />
              <PeopleFilter kind="assignee" people={assignees} value={assignee} onChange={setAssignee} viewerId={viewer?.id} />
            </>
          )}
        </>
      )}
      {data && <BarActions onCompleted={() => setShowCompleted(true)} onAdd={canAdd ? () => setAdding(true) : undefined} />}
    </div>
  );

  return (
    <div className="flex w-full max-w-[1360px] flex-col pb-10">
      {data && data.processes.length > 0 && (
        <div className="mb-[18px] flex flex-wrap gap-x-2.5 gap-y-2">
          {data.processes.map((process) => (
            <ProcessLine key={process.id} process={process} />
          ))}
        </div>
      )}
      {bar}
      <div className="mt-5">
        {query.error ? (
          <ErrorState
            error={query.error}
            title={t("error.title")}
            message={t("error.description")}
            onRetry={() => void query.refetch()}
          />
        ) : !data ? (
          <TaskBoardSkeleton />
        ) : empty ? (
          <EmptyState scene="tasks" title={t("empty.title", { name: personFirst })} description={t("empty.description")} />
        ) : (
          <TasksWorkspace
            tasks={data.tasks}
            today={data.today}
            who="assignee"
            viewerId={viewer?.id}
            justAdded={justAdded}
            endLine={t("comingUp.end", { name: personFirst })}
            emptyComingUp={pickedAssignee ? t("comingUp.filterNothing", { name: firstNameOf(pickedAssignee) }) : null}
          />
        )}
      </div>
      {viewerPerson && (
        <AddTaskDialog
          open={adding}
          onClose={() => setAdding(false)}
          onAdded={(id) => {
            setJustAdded(id);
            void invalidate();
          }}
          viewer={viewerPerson}
          subject={own ? null : subject}
          own={own}
        />
      )}
    </div>
  );
};
