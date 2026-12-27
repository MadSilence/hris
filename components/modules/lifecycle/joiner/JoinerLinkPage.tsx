"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Progress } from "@/components/desact/progress";
import { Illustration } from "@/components/illustrations/Illustration";
import { ActionStatus } from "@/components/models/ActionStatus";
import { joinerCompleteAction, joinerDocumentAction, joinerFieldsAction } from "@/components/modules/lifecycle/actions/joinerActions";
import { saveBlob } from "@/lib/saveBlob";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import { tooLargeToSend } from "@/lib/errors/tooLargeToSend";
import { cn } from "@/lib/cn";
import { daysUntil, useShortDates } from "@/lib/date";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { HandbookPageView, JoinerPage, JoinerTask, Material } from "@/models/lifecycle";
import { JoinerHandbookReader } from "./JoinerHandbookReader";
import { FirstDayAndPeople, WelcomeCard } from "./JoinerExtras";
import { JoinerMoved, JoinerShell, PillButton } from "./JoinerShell";
import { JoinerTaskWindow, type JoinerActs } from "./JoinerTaskWindow";
import { joinerTaskIcon, needsUpload, nextTask } from "./joinerTasks";
import { tokenSource, type JoinerLinkSource } from "./joinerSource";

export type JoinerLinkMode = "joiner" | "preview";

/** Where the joiner's own pages on the same token live: the link page itself, and a form or a signing opened from it. */
export const joinerHref = {
  page: (token: string) => `/joining?token=${encodeURIComponent(token)}`,
  form: (token: string, taskId: string) => `/joining/form/${taskId}?token=${encodeURIComponent(token)}`,
  sign: (token: string, taskId: string) => `/joining/sign/${taskId}?token=${encodeURIComponent(token)}`,
};

/**
 * The joiner's link page: their own tasks before day one, in the company's colour — or, once they have an account,
 * only where to log in. `mode="preview"` is HR's read-only look: the same page, every window and the handbook reader
 * open, and nothing in them acts. `token` is the joiner's and is needed only in their own mode.
 */
export function JoinerLinkPage({
  page: initialPage,
  mode,
  source,
  token,
  logoUrl,
}: {
  page: JoinerPage;
  mode: JoinerLinkMode;
  source: JoinerLinkSource;
  token?: string;
  logoUrl?: string | null;
}) {
  const t = useTranslations("joiner");
  const [page, setPage] = React.useState(initialPage);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [reading, setReading] = React.useState<{ task: JoinerTask; page: HandbookPageView } | null>(null);

  const tasks = React.useMemo(() => page.tasks ?? [], [page.tasks]);
  const open = openId ? tasks.find((task) => task.id === openId) ?? null : null;
  const live = mode === "joiner" && token ? token : null;

  // Every action answers with the page as it now is: a done task closes its window by being done.
  const settle = (res: ActionResult<JoinerPage>): string | null => {
    if (res.status === ActionStatus.SUCCESS && res.data) {
      setPage(res.data);
      setOpenId(null);
      return null;
    }
    return res.errorMessage ?? t("failed.title");
  };
  const acts: JoinerActs | null = live
    ? {
      complete: async (taskId) => settle(await joinerCompleteAction({ token: live, taskId })),
      fields: async (taskId, values) => settle(await joinerFieldsAction({ token: live, taskId, values })),
      upload: async (taskId, file) => {
        const tooLarge = tooLargeToSend(file);
        if (tooLarge) return tooLarge;
        const form = new FormData();
        form.set("token", live);
        form.set("taskId", taskId);
        form.set("file", file);
        try {
          return settle(await joinerDocumentAction(form));
        } catch (e) {
          // A body the server would not take, or a lost connection, rejects the call itself.
          return messageForError(e);
        }
      },
      signHref: (taskId) => joinerHref.sign(live, taskId),
      formHref: (taskId) => joinerHref.form(live, taskId),
    }
    : null;

  const openFile = async (material: Material) => {
    if (!material.fileId) return;
    try {
      saveBlob(await source.file(material.fileId), material.name ?? "file");
    } catch {
      showError(new Error(t("window.fileUnavailable")));
    }
  };

  const shell = (children: React.ReactNode, surface: "page" | "card" = "page") => (
    <JoinerShell companyName={page.companyName} logoUrl={logoUrl} personName={page.firstName} surface={surface}>
      {children}
    </JoinerShell>
  );

  if (page.state === "MOVED") return shell(<JoinerMoved companyName={page.companyName} loginUrl={page.loginUrl} />);

  if (reading) {
    return shell(
      <JoinerHandbookReader
        task={reading.task}
        page={reading.page}
        companyName={page.companyName}
        source={source}
        onBack={() => setReading(null)}
        onAgree={acts
          ? async () => {
            const error = await acts.complete(reading.task.id);
            if (!error) setReading(null);
            return error;
          }
          : null}
      />,
      "card",
    );
  }

  const step = <NextStep page={page} tasks={tasks} onOpen={setOpenId} />;
  const tiles = <TaskTiles tasks={tasks} onOpen={setOpenId} />;
  const firstDay = <FirstDayAndPeople extras={page.extras} />;
  // With nothing left to do, the day itself comes before the thanks.
  const allDone = !nextTask(tasks);

  return shell(
    <>
      <BentoHead page={page} />
      <WelcomeCard welcome={page.extras?.welcome ?? null} companyName={page.companyName} logoUrl={logoUrl} />
      {allDone ? <>{firstDay}{step}{tiles}</> : <>{step}{tiles}{firstDay}</>}
      {!allDone && <p className="mt-4 text-body text-tertiary">{t("page.comeBack")}</p>}
      <JoinerTaskWindow
        task={open}
        companyName={page.companyName}
        acts={acts}
        source={source}
        onClose={() => setOpenId(null)}
        onOpenFile={(material) => void openFile(material)}
        onRead={(task, handbook) => {
          setOpenId(null);
          setReading({ task, page: handbook });
        }}
      />
    </>,
  );
}

/** The welcome in the company's colour, and the days to the first day beside it. */
const BentoHead: React.FC<{ page: JoinerPage }> = ({ page }) => {
  const t = useTranslations("joiner");
  const dates = useShortDates();
  const days = page.startDate ? daysUntil(page.startDate) : null;
  return (
    <div className={cn("mt-5 grid gap-3 sm:mt-9 sm:gap-4", page.startDate && "sm:grid-cols-[1fr_389px]")}>
      <section className="flex flex-col justify-between gap-2 rounded-widget bg-accent px-6 py-5 text-on-accent sm:min-h-75 sm:rounded-joiner-hero sm:px-11 sm:py-10">
        <h1 className="font-heading text-joiner-welcome-phone break-words sm:text-joiner-welcome">
          {page.firstName ? t("page.welcome", { name: page.firstName }) : t("page.welcomeNoName")}
        </h1>
        {(page.tasks?.length ?? 0) > 0 && (
          <p className="font-heading text-task-body font-medium sm:text-joiner-lead">
            {page.companyName ? t("page.intro", { company: page.companyName }) : t("page.introNoCompany")}
          </p>
        )}
      </section>
      {page.startDate && (
        <section className="flex items-center justify-between gap-4 rounded-widget bg-joiner-tint px-6 py-5 text-accent-text sm:flex-col sm:items-start sm:rounded-joiner-hero sm:px-9 sm:py-8">
          {days !== null && days > 0 ? (
            <span className="flex items-end gap-3.5 font-heading">
              <span className="text-joiner-days-phone sm:text-joiner-days">{days}</span>
              <span className="w-12 pb-1 text-hub-lead font-semibold sm:w-auto sm:max-w-16 sm:text-joiner-days-label">
                {t("page.daysToGo", { count: days })}
              </span>
            </span>
          ) : <span />}
          <span className="flex flex-col text-right sm:text-left">
            <span className="text-label font-normal text-secondary sm:text-status-line">{t("page.firstDay")}</span>
            <span className="font-heading text-hub-card sm:text-joiner-first-day">{dates.long(page.startDate, { weekday: true, hideYear: true })}</span>
          </span>
        </section>
      )}
    </div>
  );
};

/** What the next step's button says: what the joiner will do, not the task's kind. */
const useActionLabel = () => {
  const t = useTranslations("joiner");
  return (task: JoinerTask): string => {
    if (needsUpload(task)) return t("action.upload");
    switch (task.kind) {
      case "SIGN":
        return t("action.sign");
      case "ACKNOWLEDGE":
        return t("action.readPage");
      case "FILL_FIELDS":
      case "QUESTIONNAIRE":
        return t("action.fillIn");
      case "TODO":
        return t("action.markDone");
      default:
        return t("action.open");
    }
  };
};

/** The next open task, wide; or, once everything is done, the thanks. */
const NextStep: React.FC<{ page: JoinerPage; tasks: JoinerTask[]; onOpen: (id: string) => void }> = ({ page, tasks, onOpen }) => {
  const t = useTranslations("joiner");
  const dates = useShortDates();
  const label = useActionLabel();
  const next = nextTask(tasks);

  if (tasks.length === 0) return null;
  if (!next) {
    return (
      <section className="mt-6 flex flex-col items-center gap-6 rounded-widget bg-card px-6 py-8 text-center sm:mt-9 sm:flex-row sm:gap-16 sm:rounded-joiner-hero sm:px-20 sm:py-10 sm:text-left">
        <Illustration scene="celebrations" />
        <div className="flex flex-col gap-2">
          <h2 className="font-heading text-hub-sheet-title text-primary sm:text-joiner-next">{t("page.allDoneTitle")}</h2>
          <p className="text-joiner-moved text-secondary">
            {page.companyName ? t("page.allDoneBody", { company: page.companyName }) : t("page.allDoneBodyNoCompany")}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-7 sm:mt-10">
      <h2 className="font-heading text-joiner-section-phone text-primary sm:text-joiner-section">{t("page.nextStep")}</h2>
      <div className="mt-3 flex flex-col gap-4 rounded-widget bg-card p-5 sm:mt-5 sm:min-h-55 sm:flex-row sm:items-center sm:gap-9 sm:rounded-joiner-hero sm:px-9 sm:py-8">
        <div className="flex items-center gap-3.5 sm:contents">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-pill bg-joiner-tint text-accent-text sm:size-22">
            <Icon icon={joinerTaskIcon(next)} className="size-6.5 sm:size-10" />
          </span>
          <div className="flex min-w-0 flex-col sm:hidden">
            {next.dueDate && <span className="text-label font-normal text-tertiary">{t("page.by", { date: dates.date(next.dueDate, { weekday: true }) })}</span>}
            <span className="line-clamp-2 font-heading text-hub-heading text-primary">{next.title}</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {next.dueDate && (
            <span className="hidden text-body text-tertiary sm:block">{t("page.by", { date: dates.date(next.dueDate, { weekday: true }) })}</span>
          )}
          <span className="hidden font-heading text-joiner-next text-primary sm:line-clamp-2">{next.title}</span>
          {next.description && <p className="line-clamp-3 max-w-[560px] text-task-body text-secondary sm:text-hub-lead">{next.description}</p>}
        </div>
        <PillButton size="lg" arrow className="w-full sm:w-auto" onClick={() => onOpen(next.id)}>{label(next)}</PillButton>
      </div>
    </section>
  );
};

/** Every task before the start, five to a row: done in green, the next outlined in the company's colour. */
const TaskTiles: React.FC<{ tasks: JoinerTask[]; onOpen: (id: string) => void }> = ({ tasks, onOpen }) => {
  const t = useTranslations("joiner");
  const dates = useShortDates();
  const next = nextTask(tasks);
  const done = tasks.filter((task) => task.status === "DONE").length;
  if (tasks.length === 0) return null;
  const by = (task: JoinerTask) => (task.dueDate ? t("page.by", { date: dates.date(task.dueDate, { weekday: true }) }) : null);

  return (
    <section className="mt-7 sm:mt-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-heading text-joiner-section-phone text-primary sm:text-joiner-section">{t("page.everything")}</h2>
        <div className="flex items-center gap-3 sm:gap-4">
          <b className="shrink-0 font-heading text-status-line font-semibold text-accent-text sm:text-section-title">
            {t("page.progress", { done, total: tasks.length })}
          </b>
          <Progress
            value={(done / tasks.length) * 100}
            aria-label={t("page.progress", { done, total: tasks.length })}
            className="h-3 flex-1 bg-accent-muted sm:w-60 sm:flex-none"
          />
        </div>
      </div>
      <ul aria-label={t("page.tasksLabel")} className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {tasks.map((task) => {
          const isDone = task.status === "DONE";
          const isNext = task.id === next?.id;
          const line = isDone ? t("page.done") : isNext ? (by(task) ? t("page.nextBy", { date: dates.date(task.dueDate, { weekday: true }) }) : t("page.next")) : by(task);
          const body = (
            <>
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-pill",
                  isDone ? "bg-process-onboarding text-on-tag" : isNext ? "bg-card text-accent-text" : "bg-joiner-tint text-accent-text",
                )}
              >
                <Icon icon={isDone ? Tick02Icon : joinerTaskIcon(task)} className={isDone ? "size-5" : "size-5.5"} />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 sm:gap-1.5">
                <b className={cn("line-clamp-2 font-heading text-hub-card sm:text-joiner-tile", isDone ? "text-status-approved-text" : "text-primary")}>
                  {task.title}
                </b>
                {line && <span className={cn("text-label font-normal", isDone ? "text-status-approved-fill" : "text-tertiary")}>{line}</span>}
              </span>
            </>
          );
          const tile = cn(
            "flex h-full w-full items-center gap-3.5 rounded-simple-dialog px-4 py-3.5 text-left sm:min-h-44 sm:flex-col sm:items-start sm:justify-between sm:rounded-widget sm:p-5",
            isDone ? "bg-status-approved-bg" : isNext ? "bg-joiner-tint ring-2 ring-inset ring-accent" : "bg-card",
          );
          return (
            <li key={task.id} data-test="joiner-task">
              {isDone ? (
                <div className={tile}>{body}</div>
              ) : (
                <button type="button" className={cn(tile, "transition-colors hover:ring-2 hover:ring-inset hover:ring-accent-ring")} onClick={() => onOpen(task.id)}>
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

/** The joiner's own page on their token: the server resolved the link, the browser reads what the tasks name. */
export function JoinerTokenPage({ token, page, logoUrl }: { token: string; page: JoinerPage; logoUrl?: string | null }) {
  const source = React.useMemo(() => tokenSource(token), [token]);
  return <JoinerLinkPage page={page} mode="joiner" token={token} source={source} logoUrl={logoUrl} />;
}
