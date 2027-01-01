"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowLeft01Icon, CalendarLock01Icon, CancelCircleIcon, CheckmarkCircle02Icon, Delete02Icon, Link01Icon, PencilEdit02Icon, UserSettings01Icon, UserSwitchIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { InlineAlert } from "@/components/desact/alert";
import { Progress } from "@/components/desact/progress";
import { ErrorState } from "@/components/feedback/ErrorState";
import BackLink from "@/components/layout/BackLink/BackLink";
import { RowAction, RowActionDestructive, RowActionSeparator, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { showActionError, showError, showSuccess } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { ActionStatus } from "@/components/models/ActionStatus";
import { answered } from "@/lib/errors/answered";
import type { ActionResult } from "@/lib/errors/withActionError";
import { momentDay } from "@/lib/date";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { copyWhenReady } from "@/lib/clipboard";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useAssistantPageFacts } from "@/components/providers/AssistantContext";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import type { PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { TaskDialog } from "@/components/modules/tasks/components/TaskDialog";
import { AddTaskDialog } from "@/components/modules/tasks/components/AddTaskDialog";
import { firstNameOf } from "@/components/modules/tasks/components/TaskPieces";
import { useTaskActions } from "@/components/modules/tasks/hooks/useTaskActions";
import { useTaskDates } from "@/components/modules/tasks/lib/taskDates";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { JoinerLinkPage, JoinerLoadFailed, JoinerLoading, usePreviewSource } from "@/components/modules/lifecycle/joiner";
import {
  changeProcessManagerAction,
  changeProcessMentorAction,
  closeProcessAction,
  copyJoinerLinkAction,
  deleteProcessAction,
  keepProcessDatesAction,
  moveProcessTasksAction,
  pickLeaverTasksAction,
  reissuePreboardingLinkAction,
  updateProcessLinkPageAction,
  updateProcessTaskAction,
} from "@/components/modules/lifecycle/actions/lifecycleActions";
import {
  useInvalidateLifecycle,
  useLifecycleProcess,
  useProcessDeleteImpact,
  useProcessLinkPage,
  useProcessLinkPreview,
} from "@/components/modules/lifecycle/hooks";
import { LinkPageWindow } from "@/components/modules/lifecycle/linkPage";
import type { Process, Task } from "@/models/lifecycle";
import { ProcessStatusBadge } from "./ProcessStatusBadge";
import { ProcessBoard } from "./ProcessBoard";
import { MessageWaits } from "./MessageWaits";
import { ProcessLinkLine } from "./ProcessLinkLine";
import { progressOf } from "./boardRows";
import {
  CancelProcessDialog, ChangePersonDialog, CopyLinkDialog, DeleteProcessDialog, FinishProcessDialog, ManualLinkDialog,
} from "./ProcessDialogs";

type Open = "finish" | "cancel" | "delete" | "manager" | "mentor" | "copy" | "add" | "linkPage" | null;

const BAR: Record<Process["type"], string> = {
  ONBOARDING: "*:bg-process-onboarding",
  OFFBOARDING: "*:bg-process-offboarding",
};

/**
 * One process as a board: who does what in which phase, how far it got, and — while the new person has no account —
 * the link page their first tasks are on. Its manager reads it and does their own tasks; editing it is the
 * capabilities' say, decided by the server.
 */
export function ProcessDetailContainer({ processId }: { processId: string }) {
  const t = useTranslations("lifecycle");
  const dates = useTaskDates();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const today = useCompanyToday();
  const { data: process, isLoading, error, refetch } = useLifecycleProcess(processId);
  const invalidate = useInvalidateLifecycle();
  const actions = useTaskActions(today);
  const { userId: me } = useCurrentUser();
  const [open, setOpen] = React.useState<Open>(null);
  const [manualLink, setManualLink] = React.useState<string | null>(null);
  const [taskId, setTaskId] = React.useState<string | null>(null);
  const previewing = params.get("linkPreview") === "1";
  const impact = useProcessDeleteImpact(processId, open === "delete");
  const linkPage = useProcessLinkPage(processId, open === "linkPage");
  const linkPageError = linkPage.error;
  React.useEffect(() => {
    if (!linkPageError) return;
    showError(linkPageError);
    setOpen((now) => (now === "linkPage" ? null : now));
  }, [linkPageError]);
  const target = useUser(process?.link ? process.target.id : "");

  const title = process ? t("process.title", { type: process.type, name: process.target.name ?? "" }) : null;
  useAssistantPageFacts(title ? { count: null, name: title } : null);

  if (error) {
    return (
      <ErrorState error={error} title={t("process.failed.title")} message={t("process.failed.body")} onRetry={() => void refetch()} />
    );
  }
  if (isLoading || !process) return <ProcessSkeleton />;

  const running = !process.closedAt;
  const can = process.capabilities;
  const editable = running && can.canEdit;
  const onboarding = process.type === "ONBOARDING";
  const name = process.target.name ?? "";
  const firstName = firstNameOf(process.target);
  const progress = progressOf(process, today);
  const task = taskId ? process.tasks.find((each) => each.id === taskId) ?? null : null;
  const openCount = process.tasks.filter((each) => each.status === "OPEN" || each.status === "WAITING").length;

  /** Runs an action that answers with the process; resolves to the refusal to show, or null. */
  const act = async (result: Promise<ActionResult<unknown>>, success?: string): Promise<string | null> => {
    const res = await answered(result);
    if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? fallbackErrorMessage();
    await invalidate();
    if (success) showSuccess(success);
    return null;
  };
  const actOrToast = async (result: Promise<ActionResult<unknown>>, success?: string): Promise<boolean> => {
    const res = await answered(result);
    if (res.status !== ActionStatus.SUCCESS) {
      showActionError(res);
      return false;
    }
    await invalidate();
    if (success) showSuccess(success);
    return true;
  };

  const showPreview = (on: boolean) => {
    const next = new URLSearchParams(params.toString());
    if (on) next.set("linkPreview", "1");
    else next.delete("linkPreview");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const moveDue = (each: Task, dueDate: string) =>
    can.canEdit
      ? actOrToast(updateProcessTaskAction({ id: process.id, taskId: each.id, body: { dueDate } }), t("process.toast.moved", { date: dates.due(dueDate) }))
      : actions.move(each, dueDate);

  const reassign = (each: Task, person: PickedUser) => {
    const who = [person.firstName, person.lastName].filter(Boolean).join(" ");
    // Somebody who left hands over all they had here at once — one pick, not one per task.
    if (each.assignee?.left) {
      return actOrToast(
        pickLeaverTasksAction({ id: process.id, fromUserId: each.assignee.id, toUserId: person.id }),
        t("process.toast.picked", { name: who }),
      );
    }
    return actOrToast(
      updateProcessTaskAction({ id: process.id, taskId: each.id, body: { assigneeKind: "SPECIFIC_USER", assigneeUserId: person.id } }),
      t("process.toast.reassigned", { name: who }),
    );
  };

  const statusDate = (() => {
    if (process.status === "CANCELLED" && process.closedAt) {
      const date = dates.card(momentDay(process.closedAt));
      if (process.cancelReason === "TERMINATION_WITHDRAWN") return t("process.meta.canceledTakenBack", { date });
      if (process.cancelReason === "REHIRE_WITHDRAWN") return t("process.meta.canceledRehireTakenBack", { date });
      return t("process.meta.canceled", { date });
    }
    if (process.closedAt) return t("process.meta.finished", { date: dates.card(momentDay(process.closedAt)) });
    if (!onboarding) return t("process.meta.lastDay", { date: dates.card(process.anchorDate) });
    return process.anchorDate.slice(0, 10) > today
      ? t("process.meta.starts", { date: dates.card(process.anchorDate) })
      : t("process.meta.started", { date: dates.card(process.anchorDate) });
  })();

  const dot = <span aria-hidden className="text-disabled">·</span>;
  const hasMenu = editable;
  const drift = process.anchorDrift;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <BackLink parent={{ href: "/processes", label: t("process.back") }} />
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-page-title-lg text-primary">{title}</h1>
              {hasMenu && (
                <RowActionsMenu label={t("process.menu.label")} align="start">
                  {onboarding && process.link && (
                    <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" className="text-tertiary" />} onClick={() => setOpen("linkPage")}>
                      {t("process.menu.editLinkPage")}
                    </RowAction>
                  )}
                  {onboarding && process.link && (
                    <RowAction
                      icon={<Icon icon={Link01Icon} size="sm" className="text-tertiary" />}
                      onClick={async () => {
                        const res = await reissuePreboardingLinkAction(process.id);
                        if (res.status !== ActionStatus.SUCCESS || !res.data) return showActionError(res);
                        await invalidate();
                        showSuccess(t("process.toast.linkSent", { email: res.data.link?.email ?? process.link?.email ?? "" }));
                      }}
                    >
                      {t("process.menu.sendLink", { name: firstName })}
                    </RowAction>
                  )}
                  {onboarding && process.link && <RowActionSeparator />}
                  {can.canFinish && openCount > 0 && (
                    <RowAction icon={<Icon icon={CheckmarkCircle02Icon} size="sm" className="text-tertiary" />} onClick={() => setOpen("finish")}>
                      {t("process.finishProcess")}
                    </RowAction>
                  )}
                  <RowAction icon={<Icon icon={UserSettings01Icon} size="sm" className="text-tertiary" />} onClick={() => setOpen("manager")}>
                    {t("process.menu.changeManager", { type: process.type })}
                  </RowAction>
                  {onboarding && (
                    <RowAction icon={<Icon icon={UserSwitchIcon} size="sm" className="text-tertiary" />} onClick={() => setOpen("mentor")}>
                      {t("process.menu.changeMentor")}
                    </RowAction>
                  )}
                  {can.canFinish && (
                    <RowAction icon={<Icon icon={CancelCircleIcon} size="sm" className="text-tertiary" />} onClick={() => setOpen("cancel")}>
                      {t("process.menu.cancel")}
                    </RowAction>
                  )}
                  {can.canDelete && (
                    <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setOpen("delete")}>
                      {t("process.menu.delete")}
                    </RowActionDestructive>
                  )}
                </RowActionsMenu>
              )}
            </div>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body text-secondary">
              <span>{process.templateName}</span>
              {dot}
              <span>{statusDate}</span>
              {process.manager && (
                <>
                  {dot}
                  <span className="flex items-center gap-1.5">
                    <PersonAvatar name={process.manager.name ?? ""} avatarUrl={process.manager.avatarUrl ?? null} size={20} />
                    <PersonName id={process.manager.id}>
                      {t("process.meta.manager", { name: process.manager.name ?? "", type: process.type })}
                    </PersonName>
                  </span>
                </>
              )}
              {process.mentor && (
                <>
                  {dot}
                  <span className="flex items-center gap-1.5">
                    <PersonAvatar name={process.mentor.name ?? ""} avatarUrl={process.mentor.avatarUrl ?? null} size={20} />
                    <PersonName id={process.mentor.id}>{t("process.meta.mentor", { name: process.mentor.name ?? "" })}</PersonName>
                  </span>
                </>
              )}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <ProcessStatusBadge status={process.status} />
            {/* While tasks are open the work is adding them; finishing early stays in the menu. */}
            {editable &&
              (openCount > 0 ? (
                <Button glyph="add" type="button" onClick={() => setOpen("add")}>{t("process.addTask")}</Button>
              ) : (
                <>
                  <Button glyph="add" type="button" variant="secondary" onClick={() => setOpen("add")}>{t("process.addTask")}</Button>
                  {can.canFinish && <Button type="button" onClick={() => setOpen("finish")}>{t("process.finishProcess")}</Button>}
                </>
              ))}
            {!running && can.canDelete && (
              <Button type="button" variant="ghost" onClick={() => setOpen("delete")}>{t("process.menu.delete")}</Button>
            )}
          </div>
        </div>
      </header>

      {drift && running && (
        <InlineAlert
          tone="pending"
          icon={CalendarLock01Icon}
          title={t("process.drift.title", { type: process.type, from: dates.card(drift.from), to: dates.card(drift.to) })}
          action={
            can.canEdit ? (
              <span className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => void actOrToast(keepProcessDatesAction(process.id), t("process.toast.datesKept"))}
                >
                  {t("process.drift.keep")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void actOrToast(moveProcessTasksAction(process.id), t("process.toast.tasksMoved", { count: drift.openTaskCount }))}
                >
                  {t("process.drift.move")}
                </Button>
              </span>
            ) : undefined
          }
        >
          <p>{t("process.drift.body", { count: drift.openTaskCount })}</p>
        </InlineAlert>
      )}

      <div className="flex flex-col gap-3">
        {/* A finished process with no tasks has no progress to draw. */}
        {(running || progress.total > 0) && (
          <div className="flex flex-wrap items-center gap-3">
            <Progress
              value={progress.total ? (progress.done / progress.total) * 100 : 0}
              aria-label={t("process.progressLabel", { done: progress.done, total: progress.total })}
              className={`w-60 ${BAR[process.type]}`}
            />
            <span className="text-body text-secondary">
              {t.rich("process.progress", { done: progress.done, total: progress.total, b: (chunks) => <b className="font-semibold text-primary">{chunks}</b> })}
            </span>
            {progress.overdue > 0 && (
              <span className="inline-flex h-5.5 items-center rounded-pill bg-status-pending-bg px-2 text-hint font-semibold text-status-pending-text">
                {t("process.overdue", { count: progress.overdue })}
              </span>
            )}
          </div>
        )}
        {running && onboarding && process.link?.active && (
          <ProcessLinkLine
            link={process.link}
            firstName={firstName}
            pronouns={target.data?.pronouns}
            onOpen={() => showPreview(true)}
            onCopy={can.canEdit ? () => setOpen("copy") : undefined}
          />
        )}
        {running && onboarding && <MessageWaits process={process} />}
      </div>

      {process.tasks.length === 0 ? (
        <div className="flex flex-col items-center gap-2 border-t border-divider py-16 text-center">
          <p className="font-heading text-section-title text-primary">{t("process.empty.title")}</p>
          <p className="text-body text-secondary">{t("process.empty.body")}</p>
          {editable && (
            <Button glyph="add" type="button" variant="secondary" className="mt-3" onClick={() => setOpen("add")}>{t("process.addTask")}</Button>
          )}
        </div>
      ) : (
        <ProcessBoard process={process} today={today} onOpen={(each) => setTaskId(each.id)} />
      )}

      <TaskDialog
        task={task}
        today={today}
        viewerId={me}
        onClose={() => setTaskId(null)}
        onComplete={(each, documentId) => actions.complete(each, { documentId, quiet: true })}
        onChanged={invalidate}
        onOpenTask={setTaskId}
        can={{ moveDue: running && can.canMoveDue && Boolean(task?.canMoveDue), reassign: running && can.canReassign, cancel: editable }}
        onMoveDue={moveDue}
        onReassign={reassign}
        onCancelTask={(each) =>
          holdWithUndo({ kind: "TASK_CANCEL", targetId: each.id, message: t("process.toast.taskCanceled"), invalidate })
        }
      />

      <AddTaskDialog
        open={open === "add"}
        onClose={() => setOpen(null)}
        onAdded={() => void invalidate()}
        viewer={{ id: me ?? "", name: "" }}
        process={process}
      />

      <ChangePersonDialog
        open={open === "manager" || open === "mentor"}
        role={open === "mentor" ? "MENTOR" : "ONBOARDING_MANAGER"}
        type={process.type}
        current={open === "mentor" ? process.mentor : process.manager}
        onClose={() => setOpen(null)}
        onSave={async (person) => {
          const problem = open === "mentor"
            ? await act(changeProcessMentorAction({ id: process.id, mentorUserId: person?.id ?? null }), t("process.toast.saved"))
            : person
              ? await act(changeProcessManagerAction({ id: process.id, managerUserId: person.id }), t("process.toast.saved"))
              : null;
          if (!problem) setOpen(null);
          return problem;
        }}
      />

      {open === "linkPage" && linkPage.data && (
        <LinkPageWindow
          of={{ kind: "process", value: linkPage.data, firstName }}
          onDone={(page) => act(updateProcessLinkPageAction({ id: process.id, page }), t("process.toast.saved"))}
          onClose={() => setOpen(null)}
        />
      )}

      <FinishProcessDialog
        open={open === "finish"}
        openCount={openCount}
        onClose={() => setOpen(null)}
        onConfirm={async () => {
          const problem = await act(closeProcessAction({ id: process.id, outcome: "COMPLETED" }), t("process.toast.finished"));
          if (!problem) setOpen(null);
          return problem;
        }}
      />

      <CancelProcessDialog
        open={open === "cancel"}
        onClose={() => setOpen(null)}
        onConfirm={async () => {
          const problem = await act(closeProcessAction({ id: process.id, outcome: "CANCELLED" }), t("process.toast.canceled"));
          if (!problem) setOpen(null);
          return problem;
        }}
      />

      <DeleteProcessDialog
        open={open === "delete"}
        impact={impact.data}
        impactFailed={impact.isError}
        name={firstName}
        onClose={() => setOpen(null)}
        onConfirm={async () => {
          const res = await deleteProcessAction(process.id);
          if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? fallbackErrorMessage();
          setOpen(null);
          showSuccess(t("process.toast.deleted"));
          router.push("/processes");
          return null;
        }}
      />

      <CopyLinkDialog
        open={open === "copy"}
        name={firstName}
        onClose={() => setOpen(null)}
        onConfirm={async () => {
          const asked = copyJoinerLinkAction(process.id);
          const copied = copyWhenReady(asked.then((res) => res.data?.url ?? Promise.reject(new Error("no link"))));
          const res = await asked;
          if (res.status !== ActionStatus.SUCCESS || !res.data) return res.errorMessage ?? fallbackErrorMessage();
          setOpen(null);
          await invalidate();
          if (await copied) showSuccess(t("process.toast.linkCopied"));
          else setManualLink(res.data.url);
          return null;
        }}
      />
      <ManualLinkDialog url={manualLink} name={firstName} onClose={() => setManualLink(null)} />

      {onboarding && (
        <LinkPreview
          open={previewing}
          processId={process.id}
          title={title ?? ""}
          firstName={firstName}
          name={name}
          onClose={() => showPreview(false)}
        />
      )}
    </div>
  );
}

/**
 * The joiner's link page as they see it, over the whole screen: the same page in its read-only mode, with the way
 * back to the process on top.
 */
function LinkPreview({ open, processId, title, firstName, name, onClose }: {
  open: boolean;
  processId: string;
  title: string;
  firstName: string;
  name: string;
  onClose: () => void;
}) {
  const t = useTranslations("lifecycle");
  const page = useProcessLinkPreview(processId, open);
  const source = usePreviewSource(processId);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-page outline-none"
        >
          <DialogPrimitive.Title className="sr-only">{t("process.preview.title", { name })}</DialogPrimitive.Title>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-divider bg-card px-6 py-3">
            <DialogPrimitive.Close asChild>
              <button type="button" className="inline-flex items-center gap-1 text-label font-medium text-accent-text hover:underline">
                <Icon icon={ArrowLeft01Icon} size="sm" />
                {title}
              </button>
            </DialogPrimitive.Close>
            <span className="text-label text-secondary">{t("process.preview.note", { name: firstName })}</span>
          </div>
          {page.data ? (
            <JoinerLinkPage page={page.data} mode="preview" source={source} />
          ) : page.isError ? (
            <JoinerLoadFailed />
          ) : (
            <JoinerLoading />
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** The page's shape while it loads: the header lines, the bar, and a board of empty cards. */
function ProcessSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy>
      <div className="flex flex-col gap-3">
        <span className="h-5 w-20 shimmer rounded-control bg-mist" />
        <span className="h-10 w-96 shimmer rounded-control bg-mist" />
        <span className="h-5 w-120 max-w-full shimmer rounded-control bg-mist" />
      </div>
      <span className="h-5 w-80 shimmer rounded-control bg-mist" />
      <div className="flex flex-col gap-3 border-t border-divider pt-3">
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex gap-2.5">
            <span className="h-10 w-50 shrink-0 shimmer rounded-control bg-mist" />
            {[0, 1, 2, 3].map((cell) => <span key={cell} className="h-18 w-53 shrink-0 shimmer rounded-task-column bg-mist" />)}
          </div>
        ))}
      </div>
    </div>
  );
}

