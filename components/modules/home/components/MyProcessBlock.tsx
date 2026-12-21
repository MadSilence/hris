"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckListIcon, FileVerifiedIcon, Note01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Progress } from "@/components/desact/progress";
import { Skeleton } from "@/components/desact/skeleton";
import { useMyProcess } from "@/components/modules/lifecycle/hooks";
import { TASK_KIND_ICON } from "@/components/modules/lifecycle/templates/editor/TaskKindIcon";
import { TaskDialog, useTasksPage } from "@/components/modules/tasks";
import { useTaskActions } from "@/components/modules/tasks/hooks/useTaskActions";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { cn } from "@/lib/cn";
import { dateToISO, daysUntil, useShortDates } from "@/lib/date";
import type { MyProcess, TaskKind } from "@/models/lifecycle";

/** The kinds the block draws its own way; the rest wear the product's kind icon. */
const ROW_ICON: Partial<Record<TaskKind, IconSvgElement>> = {
  TODO: CheckListIcon,
  ACKNOWLEDGE: FileVerifiedIcon,
  QUESTIONNAIRE: Note01Icon,
};

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");

const Person: React.FC<{ person: { id: string; name: string; avatarUrl: string | null }; line: string }> = ({ person, line }) => (
  <span className="flex min-w-0 items-center gap-2 text-body text-secondary">
    <Avatar className="size-6 shrink-0">
      {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
      <AvatarFallback name={person.name} className="text-avatar-xs">{initials(person.name)}</AvatarFallback>
    </Avatar>
    <PersonName id={person.id} name={line} className="truncate" />
  </span>
);

/**
 * Home's first block for the person a running onboarding or offboarding is about: how far along it is, who to ask, and
 * their own next three tasks. Fixed above the widgets — not a widget, so it cannot be removed — and gone when there is
 * no such process or it could not be read: it is a help, never an error on Home.
 */
export const MyProcessBlock: React.FC = () => {
  const { data, isLoading } = useMyProcess();
  if (isLoading) return <MyProcessLoading />;
  if (!data) return null;
  return <MyProcessCard mine={data} />;
};

const MyProcessLoading: React.FC = () => {
  const t = useTranslations("home");
  return (
    <section role="status" aria-label={t("myProcess.loading")} className="mb-10 flex flex-col gap-12 rounded-widget bg-card px-7 py-6 shadow-widget lg:flex-row">
      <div className="flex w-full flex-col gap-3 lg:w-[400px]">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="mt-6 h-4 w-full" />
        <Skeleton className="mt-10 h-6 w-64" />
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <Skeleton className="h-4 w-24" />
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-9 w-full" />)}
      </div>
    </section>
  );
};

const MyProcessCard: React.FC<{ mine: MyProcess }> = ({ mine }) => {
  const t = useTranslations("home");
  const dates = useShortDates();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const offboarding = mine.type === "OFFBOARDING";
  const days = mine.anchorDate ? daysUntil(mine.anchorDate) : null;
  const long = mine.anchorDate ? dates.long(mine.anchorDate, { weekday: true, hideYear: true }) : null;
  const today = dateToISO(new Date());
  const isLate = (dueDate: string | null) => Boolean(dueDate) && (dueDate ?? "") < today;
  const next = [...mine.next].sort((a, b) => Number(isLate(b.dueDate)) - Number(isLate(a.dueDate)));
  const oneHelper = !offboarding && mine.manager && mine.mentor && mine.manager.id === mine.mentor.id;

  const chip = (() => {
    if (days === null) return null;
    if (offboarding) return days > 0 ? t("myProcess.daysToGo", { count: days }) : days === 0 ? t("myProcess.lastDayToday") : null;
    return days > 0 ? t("myProcess.startsOn", { date: dates.date(mine.anchorDate) }) : t("myProcess.week", { n: Math.floor(-days / 7) + 1 });
  })();
  const sub = !long ? null
    : offboarding ? t("myProcess.lastDay", { date: long })
      : days !== null && days > 0 ? t("myProcess.firstDayIs", { date: long }) : t("myProcess.started", { date: long });

  return (
    <section className="mb-10 flex flex-col gap-8 rounded-widget bg-card px-7 py-6 shadow-widget lg:flex-row lg:gap-12">
      <div className="flex w-full min-w-0 flex-col lg:w-[400px] lg:shrink-0">
        <div className="flex items-center justify-between gap-3">
          <h2 className="truncate font-heading text-widget-title text-primary">
            {offboarding ? t("myProcess.offboardingTitle") : t("myProcess.onboardingTitle")}
          </h2>
          {chip && (
            <span
              className={cn(
                "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-pill px-2.5 text-hint font-semibold",
                offboarding ? "bg-process-offboarding-bg text-process-offboarding-text" : "bg-status-approved-bg text-status-approved-text",
              )}
            >
              <span className={cn("size-1.5 rounded-pill", offboarding ? "bg-process-offboarding" : "bg-process-onboarding")} />
              {chip}
            </span>
          )}
        </div>
        {sub && <p className="mt-1.5 text-body text-secondary">{sub}</p>}
        <div className="mt-7 flex items-center gap-3">
          <span className="shrink-0 text-body font-semibold text-primary">{t("myProcess.progress", { done: mine.done, total: mine.total })}</span>
          <Progress
            value={mine.total ? (mine.done / mine.total) * 100 : 0}
            aria-label={t("myProcess.progress", { done: mine.done, total: mine.total })}
            className={cn(
              "h-1.5 flex-1",
              offboarding ? "[&>[data-slot=progress-indicator]]:bg-process-offboarding" : "[&>[data-slot=progress-indicator]]:bg-process-onboarding",
            )}
          />
        </div>
        <div className="mt-auto flex flex-col gap-2 pt-5">
          {mine.manager && (
            <Person
              person={mine.manager}
              line={offboarding
                ? t("myProcess.offboardingManager", { name: mine.manager.name })
                : oneHelper
                  ? t("myProcess.managerAndMentor", { name: mine.manager.name })
                  : t("myProcess.onboardingManager", { name: mine.manager.name })}
            />
          )}
          {mine.mentor && !oneHelper && <Person person={mine.mentor} line={t("myProcess.mentor", { name: mine.mentor.name })} />}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className={cn("flex items-center justify-between gap-3 pb-3", next.length > 0 && "border-b border-divider")}>
          <span className="text-label font-semibold text-secondary">{t("myProcess.nextForYou")}</span>
          <Link href="/tasks" className="text-label text-accent-text hover:underline">{t("myProcess.allTasks")}</Link>
        </div>
        {next.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-pill bg-status-approved-bg text-status-approved-icon">
              <Icon icon={Tick02Icon} />
            </span>
            <b className="text-card-title text-primary">{t("myProcess.allSetTitle")}</b>
            <span className="text-body text-tertiary">{t("myProcess.allSetBody")}</span>
          </div>
        ) : (
          <ul>
            {next.map((task) => (
              <li key={task.id} className="border-b border-divider last:border-b-0">
                <button type="button" onClick={() => setOpenId(task.id)} className="flex h-[53px] w-full items-center gap-3 text-left hover:bg-subtle">
                  <span className="size-5 shrink-0 rounded-pill border border-strong" />
                  <Icon icon={ROW_ICON[task.kind] ?? TASK_KIND_ICON[task.kind]} className="size-4.5 shrink-0 text-secondary" />
                  <span className="min-w-0 flex-1 truncate text-body font-medium text-primary">{task.title}</span>
                  {task.dueDate &&
                    (isLate(task.dueDate) ? (
                      <span className="shrink-0 text-label leading-5 font-medium text-status-declined-text">
                        {t("myProcess.overdue", { date: dates.date(task.dueDate, { weekday: true }) })}
                      </span>
                    ) : (
                      <span className="shrink-0 text-label font-normal text-tertiary">
                        {t("myProcess.by", { date: dates.date(task.dueDate, { weekday: true }) })}
                      </span>
                    ))}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {openId && <OpenTask id={openId} onClose={() => setOpenId(null)} />}
    </section>
  );
};

/** The shared task window for one of the person's own tasks, read from their Tasks list once a row is pressed. */
const OpenTask: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const { user } = useCurrentUser();
  const { data } = useTasksPage("MINE", null, null);
  const actions = useTaskActions(data?.today);
  const task = data?.tasks.find((candidate) => candidate.id === id) ?? null;
  if (!data) return null;
  return (
    <TaskDialog
      task={task}
      today={data.today}
      viewerId={user?.id}
      onClose={onClose}
      onComplete={(done, documentId) => actions.complete(done, { documentId, quiet: true })}
      onChanged={actions.invalidate}
    />
  );
};
