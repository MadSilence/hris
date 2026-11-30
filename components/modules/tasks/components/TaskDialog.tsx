"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { showSuccess } from "@/lib/errors/errorToast";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { cn } from "@/lib/cn";
import { ActionStatus } from "@/components/models/ActionStatus";
import { messageForError } from "@/lib/errors/errorMessages";
import { requiresFile, type Task } from "@/models/lifecycle";
import { documentService } from "@/components/modules/organization/modules/profile/modules/personalDocuments/services/documentService";
import { updateUserAttributesAction } from "@/components/modules/organization/modules/profile/actions/updateUserAttributesAction";
import { answerQuestionnaireAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { decideAutomationApprovalAction } from "@/components/modules/automations/actions/automationActions";
import { FilePickButton } from "@/components/modules/lifecycle/shared/FilePickButton";
import { TaskFieldInput, canFillInPlace } from "@/components/modules/lifecycle/tasks/TaskFieldInput";
import { TaskMaterials } from "@/components/modules/lifecycle/tasks/TaskMaterials";
import { QuestionnaireForm } from "@/components/modules/lifecycle/tasks/QuestionnaireForm";
import { openFile } from "@/components/modules/lifecycle/tasks/TaskList";
import { daysBetween, isLate } from "../lib/buckets";
import { useTaskDates } from "../lib/taskDates";
import { Face, SOURCE_ICON, firstNameOf, useSourceLabel } from "./TaskPieces";

type Props = {
  task: Task | null;
  today: string;
  /** The reader: a task somebody else does says so in the footer — "Anna does this". */
  viewerId: string | null | undefined;
  onClose: () => void;
  /** Done: held with Undo; resolves false when refused, which the window then says in its own red line (TN4). */
  onComplete: (task: Task, documentId?: string | null) => Promise<boolean>;
  /** Something was done in place that closes the task by itself — fields saved, a file uploaded, answers sent. */
  onChanged: () => Promise<unknown>;
  /** Opens another task of the list in this window — the one a waiting task waits for. */
  onOpenTask?: (id: string) => void;
};

/**
 * The simple task window (`TaskDialog`, profile-tasks § "Task window"; Ulia: simple to-dos, not a tracker): 520,
 * radius 24 — where it is from + ×, the task 24/30, "Due Tue, 24 Nov · 1 day late" (amber when late), what to do, and
 * **one primary with a tick** on the right. **No comments** (O5), no Close beside the ×.
 *
 * - fill in (TL1): the fields, "✓ Save and mark done" — saving them is what closes the task (the server's listener);
 * - to-do (TL2): "✓ Mark done";
 * - somebody else's (TL3): "{face} **Anna** does this" on the left, no button; an admin gets "✓ Mark done" too (TN1);
 * - waiting (TM4): the title greyed, "Opens after **Welcome meeting** is done.", no button;
 * - refused (TN4): the window stays with what was filled and a red line.
 *
 * Kinds the boards do not draw — a document to upload, a questionnaire, a signature, an acknowledgement, material —
 * are built in the same frame from the task row's behaviour (`TaskList`); the question is with the designers (G3).
 */
export const TaskDialog: React.FC<Props> = ({ task, today, viewerId, onClose, onComplete, onChanged, onOpenTask }) => (
  <Dialog open={task !== null} onOpenChange={(open) => !open && onClose()}>
    {task && (
      <DialogContent frame="simple" className="gap-4 p-6" aria-describedby={undefined}>
        <TaskWindowBody key={task.id} task={task} today={today} viewerId={viewerId} onClose={onClose} onComplete={onComplete} onChanged={onChanged} onOpenTask={onOpenTask} />
      </DialogContent>
    )}
  </Dialog>
);

const TaskWindowBody: React.FC<Omit<Props, "task"> & { task: Task }> = ({ task, today, viewerId, onClose, onComplete, onChanged, onOpenTask }) => {
  const t = useTranslations("tasks");
  const tLifecycle = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const dates = useTaskDates();
  const sourceLabel = useSourceLabel();
  const source = sourceLabel(task.source);
  const waiting = task.status === "WAITING";
  const late = isLate(task, today);
  const [working, setWorking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [tried, setTried] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [values, setValues] = React.useState<Record<string, unknown>>({});

  const mineToDo = Boolean(task.canComplete) && !waiting;
  const assigneeFirst = firstNameOf(task.assignee);

  const run = async (body: () => Promise<boolean | void>) => {
    setWorking(true);
    setError(null);
    try {
      const ok = await body();
      if (ok === false) setError(t("window.failed"));
    } catch (e) {
      setError(messageForError(e) || t("window.failed"));
    } finally {
      setWorking(false);
    }
  };

  /** Done, held with Undo: the window closes and the toast says so; refused, it stays with a red line. */
  const markDone = (documentId?: string | null) =>
    run(async () => {
      const ok = await onComplete(task, documentId);
      if (ok) onClose();
      return ok;
    });

  const upload = (picked: File) =>
    documentService.uploadPersonalDocument({ userId: task.subject.id, file: picked, categoryId: task.category?.id ?? null });

  const dueLine = task.dueDate
    ? late
      ? t("window.dueLate", { date: dates.due(task.dueDate), count: daysBetween(task.dueDate, today) })
      : t("window.due", { date: dates.due(task.dueDate) })
    : null;

  // What the footer's one primary does, by kind. Null: nothing to press here.
  let primary: React.ReactNode = null;
  let body: React.ReactNode = null;

  if (mineToDo) {
    if (task.kind === "FILL_FIELDS") {
      const fields = (task.fields ?? []).filter((f) => !f.filled);
      if (!canFillInPlace(task.fields ?? [])) {
        primary = (
          <Button asChild>
            <Link href={`/organization/people/${task.subject.id}/personal`} className="no-underline">{tLifecycle("taskList.fillOnProfile")}</Link>
          </Button>
        );
      } else {
        body = (
          <div className="flex flex-col gap-4">
            {fields.map((f) => (
              <div key={f.id} className="flex flex-col gap-1">
                <TaskFieldInput
                  field={{ ...f, isFilled: f.filled }}
                  value={values[f.id]}
                  onChange={(v) => setValues((all) => ({ ...all, [f.id]: v }))}
                  disabled={working}
                />
                <FieldError>{tried && f.isRequired && isEmpty(values[f.id]) ? t("window.fillThis") : null}</FieldError>
              </div>
            ))}
          </div>
        );
        primary = (
          <Button
            glyph="complete"
            type="button"
            loading={working}
            onClick={() => {
              setTried(true);
              if (fields.some((f) => f.isRequired && isEmpty(values[f.id])) || Object.keys(values).length === 0) return;
              void run(async () => {
                const res = await updateUserAttributesAction({ userId: task.subject.id, values });
                if (res.status !== ActionStatus.SUCCESS) {
                  setError(res.errorMessage ?? t("window.failed"));
                  return;
                }
                // Saving the fields is what closes the task (the server's listener) — there is nothing to undo here.
                showSuccess(t("toast.done"));
                await onChanged();
                onClose();
              });
            }}
          >
            {t("window.saveAndMarkDone")}
          </Button>
        );
      }
    } else if ((task.kind === "TODO" && requiresFile(task)) || task.kind === "DOCUMENT") {
      body = (
        <div className="flex flex-col gap-1.5">
          <FilePickButton file={file} disabled={working} onPickAction={setFile} />
          <FieldError>{tried && !file ? tLifecycle("shared.pickFile") : null}</FieldError>
          {task.category && (
            <p className="text-hint text-tertiary">{tLifecycle("taskList.fileIn", { category: task.category.name ?? tLifecycle("taskList.namedCategory") })}</p>
          )}
        </div>
      );
      const closesItself = task.kind === "DOCUMENT" && Boolean(task.category);
      primary = (
        <Button
          glyph="complete"
          type="button"
          loading={working}
          onClick={() => {
            setTried(true);
            if (!file) return;
            void run(async () => {
              const doc = await upload(file);
              // With a category the file's arrival closes the task (the listener); with none, the file closes it here.
              if (closesItself) {
                showSuccess(t("toast.done"));
                await onChanged();
                onClose();
                return;
              }
              const ok = await onComplete(task, doc.id);
              if (ok) onClose();
              return ok;
            });
          }}
        >
          {task.kind === "DOCUMENT" ? tCommon("actions.upload") : tLifecycle("shared.attachAndMarkDone")}
        </Button>
      );
    } else if (task.kind === "TODO" || task.kind === "ACKNOWLEDGE") {
      primary = (
        <Button glyph="complete" type="button" loading={working} onClick={() => void markDone()}>
          {task.kind === "ACKNOWLEDGE" ? tLifecycle("shared.iHaveReadIt") : t("window.markDone")}
        </Button>
      );
    } else if (task.kind === "QUESTIONNAIRE") {
      body = (
        <QuestionnaireForm
          taskId={task.id}
          questions={task.questions ?? []}
          onSubmit={async (answers) => {
            const res = await answerQuestionnaireAction({ id: task.id, answers });
            if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? tLifecycle("shared.answersNotSent");
            showSuccess(t("toast.done"));
            await onChanged();
            onClose();
            return null;
          }}
        />
      );
    } else if (task.kind === "SIGN" && task.envelopeId) {
      primary = (
        <Button asChild>
          <Link href={`/documents/sign/${task.envelopeId}`} className="no-underline">{t("window.sign")}</Link>
        </Button>
      );
    } else if (task.kind === "APPROVE_AUTOMATION") {
      const decide = (approve: boolean) =>
        run(async () => {
          const res = await decideAutomationApprovalAction({ taskId: task.id, approve });
          if (res.status !== ActionStatus.SUCCESS) {
            setError(res.errorMessage ?? tLifecycle("taskList.decisionNotSaved"));
            return;
          }
          await onChanged();
          onClose();
        });
      primary = (
        <span className="flex gap-2">
          <Button type="button" variant="secondary" disabled={working} onClick={() => void decide(false)}>{tLifecycle("taskList.decline")}</Button>
          <Button type="button" variant="approve" disabled={working} onClick={() => void decide(true)}>{tLifecycle("taskList.approve")}</Button>
        </span>
      );
    }
  }

  const someoneElse = !waiting && Boolean(task.assignee) && task.assignee?.id !== viewerId;
  const firstWaitedFor = task.waitingFor[0];

  return (
    <>
      <div className="flex h-6 items-center gap-1.5 pr-10 text-body font-medium text-secondary">
        {source && (
          <>
            <Icon icon={SOURCE_ICON[task.source ?? "MANUAL"]} size="sm" className="size-3.5" />
            {source}
          </>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <DialogTitle className={cn("font-heading text-task-title", waiting ? "text-tertiary" : "text-primary")}>
          {task.title}
        </DialogTitle>
        {dueLine && (
          <p className={cn("text-task-body", late ? "text-status-pending-text" : "text-secondary")}>{dueLine}</p>
        )}
      </div>
      {task.description && (
        <DialogDescription className="text-task-body whitespace-pre-wrap text-primary">{task.description}</DialogDescription>
      )}
      {(task.materials ?? []).length > 0 && <TaskMaterials materials={task.materials} onOpenFile={openFile} />}
      {waiting && firstWaitedFor && (
        <p className="rounded-tint bg-mist px-3.5 py-3 text-body text-secondary">
          {t.rich("window.opensAfter", {
            task: firstWaitedFor.name ?? "",
            link: (chunks) =>
              onOpenTask ? (
                <button type="button" className="font-semibold text-primary hover:underline" onClick={() => onOpenTask(firstWaitedFor.id)}>
                  {chunks}
                </button>
              ) : (
                <b className="font-semibold text-primary">{chunks}</b>
              ),
          })}
        </p>
      )}
      {body}
      <FormError message={error} />
      {(primary || someoneElse) && (
        <div className="flex items-center gap-2 pt-2">
          {someoneElse && task.assignee && (
            <span className="flex min-w-0 items-center gap-2 text-body text-secondary">
              <Face person={task.assignee} size={20} />
              <span className="truncate">
                {t.rich("window.doesThis", { name: assigneeFirst, b: (chunks) => <b className="font-semibold text-primary">{chunks}</b> })}
              </span>
            </span>
          )}
          <span className="flex-1" />
          {primary}
        </div>
      )}
    </>
  );
};

const isEmpty = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
