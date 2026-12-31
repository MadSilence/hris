"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import PageTitle from "@/components/layout/PageTitle";
import { useCanAccess } from "@/components/auth/useAccess";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import type { TasksView } from "@/models/lifecycle";
import { useInvalidateTasks, useTasksPage, useTasksPageCompleted } from "../hooks/useTasksQueries";
import { useKeepPicked } from "../hooks/useKeepPicked";
import { AddTaskDialog, type AddTaskPerson } from "./AddTaskDialog";
import { CompletedTrail, CompletedView, type CompletedColumn } from "./CompletedView";
import { PeopleFilter } from "./PeopleFilter";
import { BarActions } from "./ProfileTasksTab";
import { TaskBoardSkeleton } from "./TaskBoard";
import type { TaskWho } from "./TaskCard";
import { firstNameOf } from "./TaskPieces";
import { TASK_PARAM } from "../lib/taskLink";
import { TasksWorkspace, useJustAdded } from "./TasksWorkspace";
import { displayName, givenName } from "@/models/user/personName";

/**
 * The Tasks page: My tasks (what I do, about anyone) and, for whoever sees other people's tasks, All tasks. An
 * employee with nobody else's tasks gets no tabs and no filters. No process lines — they belong to one person.
 */
export const TasksPageContainer: React.FC = () => {
  const t = useTranslations("tasks");
  const linked = useSearchParams()?.get(TASK_PARAM) ?? null;
  const { user: viewer } = useCurrentUser();
  // While the first answer is on its way, the tabs are drawn for whoever may see anybody's processes.
  const mayHaveAll = useCanAccess("PEOPLE.LIFECYCLE_PROCESSES", "VIEW");
  const [view, setView] = React.useState<TasksView>("MINE");
  const [person, setPerson] = React.useState<string | null>(null);
  const [assignee, setAssignee] = React.useState<string | null>(null);
  const [showCompleted, setShowCompleted] = React.useState(false);
  const [adding, setAdding] = React.useState(false);
  const [justAdded, setJustAdded] = useJustAdded();
  const query = useTasksPage(view, person, view === "ALL" ? assignee : null);
  const completed = useTasksPageCompleted(view, person, view === "ALL" ? assignee : null, showCompleted);
  const invalidate = useInvalidateTasks();
  const data = query.data;
  // The previous answer is kept for the counts while a new one loads; the board shows only the picked tab's answer.
  const board = data && data.view === view ? data : undefined;
  const canSeeAll = data ? data.canSeeAll : mayHaveAll;
  const people = useKeepPicked(board?.people, person);
  const assignees = useKeepPicked(board?.assignees, assignee);

  const switchTo = (next: TasksView) => {
    setView(next);
    setPerson(null);
    setAssignee(null);
  };

  const viewerPerson: AddTaskPerson | null = viewer
    ? { id: viewer.id, name: displayName(viewer), firstName: givenName(viewer), avatarUrl: viewer.avatarUrl }
    : null;

  const who: TaskWho = !canSeeAll ? "none" : view === "ALL" ? "subjectName" : "subject";
  const filtered = person !== null || assignee !== null;
  const empty = board !== undefined && board.tasks.length === 0 && !filtered;
  const parentLabel = view === "ALL" ? t("page.allTasks") : t("page.myTasks");
  const completedColumns: CompletedColumn[] = !canSeeAll ? [] : view === "ALL" ? ["person", "doneBy"] : ["person"];
  const pickedPerson = person ? people.find((p) => p.id === person) : undefined;
  const pickedAssignee = assignee ? assignees.find((p) => p.id === assignee) : undefined;
  const nobody = pickedPerson ?? pickedAssignee;

  const tabs = canSeeAll && !showCompleted && (
    <Tabs value={view} onValueChange={(v) => switchTo(v as TasksView)} className="mt-7">
      <TabsList>
        <TabsTrigger value="MINE">
          {t("page.myTasks")}
          {data && <span className="ml-1.5 opacity-75">{data.counts.mine}</span>}
        </TabsTrigger>
        <TabsTrigger value="ALL">
          {t("page.allTasks")}
          {data && data.counts.all !== null && <span className="ml-1.5 opacity-75">{data.counts.all}</span>}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );

  return (
    <div className="flex w-full max-w-[1360px] flex-col pb-10">
      <div className="flex min-h-9 items-center justify-between gap-4">
        <PageTitle>{t("page.title")}</PageTitle>
        {data && !showCompleted && <BarActions onCompleted={() => setShowCompleted(true)} onAdd={() => setAdding(true)} />}
      </div>
      {tabs}

      {showCompleted ? (
        <div className="mt-6 flex flex-col gap-5">
          <CompletedTrail
            parent={parentLabel}
            count={completed.data?.pages[0]?.total ?? null}
            onBack={() => setShowCompleted(false)}
          />
          <CompletedView today={data?.today} columns={completedColumns} query={completed} />
        </div>
      ) : (
        <>
          {board && canSeeAll && !empty && (
            <div className="mt-6 flex min-h-9 flex-wrap items-center gap-2.5">
              <PeopleFilter kind="person" people={people} value={person} onChange={setPerson} pickedName="full" />
              {view === "ALL" && (
                <>
                  <span aria-hidden className="mx-1.5 h-3.5 w-px bg-[var(--border-field)]" />
                  <PeopleFilter kind="assignee" people={assignees} value={assignee} onChange={setAssignee} viewerId={viewer?.id} />
                </>
              )}
            </div>
          )}
          <div className="mt-5">
            {query.error ? (
              <ErrorState
                error={query.error}
                title={t("error.pageTitle")}
                message={t("error.description")}
                onRetry={() => void query.refetch()}
              />
            ) : !board ? (
              <TaskBoardSkeleton />
            ) : empty ? (
              <EmptyState scene="tasks" title={t("page.emptyTitle")} description={t("page.emptyDescription")} />
            ) : (
              <TasksWorkspace
                tasks={board.tasks}
                today={board.today}
                who={who}
                viewerId={viewer?.id}
                // Another link while the page is open is another window.
                key={linked}
                openFirst={linked}
                justAdded={justAdded}
                endLine={t("comingUp.endPage")}
                emptyComingUp={nobody ? t("comingUp.filterNothing", { name: firstNameOf(nobody) }) : null}
              />
            )}
          </div>
        </>
      )}

      {viewerPerson && (
        <AddTaskDialog
          open={adding}
          onClose={() => setAdding(false)}
          onAdded={(id) => {
            setJustAdded(id);
            void invalidate();
          }}
          viewer={viewerPerson}
          own={!canSeeAll}
        />
      )}
    </div>
  );
};
