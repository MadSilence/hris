"use client";

import * as React from "react";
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
import { TasksWorkspace, useJustAdded } from "./TasksWorkspace";

/**
 * The sidebar page Tasks (hris/design/screens/tasks-page; LIFECYCLE_PROCESSES.md § 4.12): **My tasks** — what I do,
 * about anyone — and, for whoever sees other people's tasks, **All tasks** about the people they look after. An
 * employee with nobody else's tasks gets no tabs and no filters (TP3). Built from the profile tab's parts; no process
 * lines (they belong to one person) and no comments (O5).
 */
export const TasksPageContainer: React.FC = () => {
  const t = useTranslations("tasks");
  const { user: viewer } = useCurrentUser();
  // While the first answer is on its way, the tabs are drawn for whoever may see anybody's processes (TP9).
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
  // The previous answer is kept while a new one loads, for the counts; the board itself shows only an answer for the
  // tab that is picked — a switch draws the skeleton, not the other tab's tasks (walk 2026-11-30).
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
    ? { id: viewer.id, name: `${viewer.firstName ?? ""} ${viewer.lastName ?? ""}`.trim(), firstName: viewer.firstName, avatarUrl: viewer.avatarUrl }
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
      <PageTitle>{t("page.title")}</PageTitle>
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
          <div className="mt-6 flex min-h-9 flex-wrap items-center gap-2.5">
            {board && canSeeAll && !empty && (
              <>
                <PeopleFilter kind="person" people={people} value={person} onChange={setPerson} pickedName="full" />
                {view === "ALL" && (
                  <>
                    <span aria-hidden className="mx-1.5 h-3.5 w-px bg-[var(--border-field)]" />
                    <PeopleFilter kind="assignee" people={assignees} value={assignee} onChange={setAssignee} viewerId={viewer?.id} />
                  </>
                )}
              </>
            )}
            {data && <BarActions onCompleted={() => setShowCompleted(true)} onAdd={() => setAdding(true)} />}
          </div>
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
