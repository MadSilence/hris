"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Alert02Icon, CancelCircleIcon, CheckmarkCircle02Icon, CircleIcon, HourglassIcon, Message01Icon, PencilEdit02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TASK_KIND_ICON } from "@/components/modules/lifecycle/templates/editor/TaskKindIcon";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { FormError } from "@/components/feedback/FormError";
import { FieldError } from "@/components/desact/field-error";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { internalApiClient } from "@/components/clients/apiClient";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useDateFormatter } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import { documentService } from "@/components/modules/organization/modules/profile/modules/personalDocuments/services/documentService";
import { updateUserAttributesAction } from "@/components/modules/organization/modules/profile/actions/updateUserAttributesAction";
import { addTaskCommentAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { decideAutomationApprovalAction } from "@/components/modules/automations/actions/automationActions";
import {
  requiresFile,
  type Material,
  type Task,
  type TaskComment,
} from "@/models/lifecycle";
import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import { SigningPill } from "@/components/modules/signing/components/SigningPanel";
import { TaskMaterials } from "./TaskMaterials";
import { saveBlob } from "@/lib/saveBlob";
import { TaskComments } from "./TaskComments";
import { explain } from "@/lib/feedback/explainToast";
import { TaskFieldInput, canFillInPlace, homeAddressFirst, lacksCountry } from "./TaskFieldInput";
import { FilePickButton } from "@/components/modules/lifecycle/shared/FilePickButton";
import { TaskDescription } from "@/components/modules/tasks/components/TaskDescription";


type Props = {
  tasks: Task[];
  /** A Sign task's signing, by its envelope — on a process page, to say how it stands or how it ended. */
  signingOf?: (envelopeId: string) => EnvelopeDTO | undefined;
  /** Show whose task it is — on a process page, where tasks belong to several people. */
  showAssignee?: boolean;
  /** Show whom it is about — in the Tasks tab, where tasks are about several people. */
  showSubject?: boolean;
  /**
   * The reader, in the Tasks tab: a task listed there but assigned to somebody else is an approval delegated to the
   * reader for today, and its row says for whom.
   */
  viewerId?: string;
  /** Tick a to-do or acknowledge; a to-do that requires a file is ticked with the file it was given. */
  onCompleteAction?: (task: Task, documentId?: string | null) => void | Promise<void>;
  canComplete?: (task: Task) => boolean;
  /** Whether the reader is the one the task is assigned to: only they acknowledge and answer. */
  isMine?: (task: Task) => boolean;
  /** Something was done in place — a field filled, a file uploaded, answers sent: read the tasks again. */
  onChangedAction?: () => void | Promise<void>;
  /** A running process's own edits; without them the row has no menu. */
  onEditAction?: (task: Task) => void;
  onCancelAction?: (task: Task) => void;
  busyTaskId?: string | null;
  /**
   * The template editor's preview of what the person sees: the rows as they will look, their fields usable,
   * nothing sent — no button acts, and there are no comments or menus.
   */
  preview?: boolean;
};

/**
 * Tasks, one row each, done where they are shown: a to-do is ticked —
 * with its file when it asks for one —, fields are filled and a document uploaded in the row itself. The profile is
 * reached only for a field the row cannot show, and a questionnaire's form opens on its own page. Whatever is done goes through
 * the profile's own checks; nothing here grants anything.
 */
export function TaskList({
  tasks, showAssignee, showSubject, viewerId, onCompleteAction, canComplete, isMine, onChangedAction, onEditAction,
  onCancelAction, busyTaskId, preview, signingOf,
}: Props) {
  return (
    <ul className="divide-y divide-divider rounded-control border border-divider">
      {tasks.map((task) => (
        <TaskListRow
          key={task.id}
          task={task}
          showAssignee={showAssignee}
          showSubject={showSubject}
          viewerId={viewerId}
          onCompleteAction={onCompleteAction}
          canComplete={canComplete?.(task) ?? true}
          mine={isMine?.(task) ?? true}
          onChangedAction={onChangedAction}
          onEditAction={onEditAction}
          onCancelAction={onCancelAction}
          busy={busyTaskId === task.id}
          preview={preview}
          signing={task.kind === "SIGN" && task.envelopeId ? signingOf?.(task.envelopeId) : undefined}
        />
      ))}
    </ul>
  );
}

function TaskListRow({
  task, showAssignee, showSubject, viewerId, onCompleteAction, canComplete, mine, onChangedAction, onEditAction, onCancelAction, busy, preview,
  signing,
}: {
  task: Task;
  signing?: EnvelopeDTO;
  showAssignee?: boolean;
  showSubject?: boolean;
  viewerId?: string;
  onCompleteAction?: Props["onCompleteAction"];
  canComplete: boolean;
  mine: boolean;
  onChangedAction?: Props["onChangedAction"];
  onEditAction?: Props["onEditAction"];
  onCancelAction?: Props["onCancelAction"];
  busy: boolean;
  preview?: boolean;
}) {
  const formatDisplayDate = useDateFormatter();
  const t = useTranslations("lifecycle");
  const [commentsOpen, setCommentsOpen] = useState(false);
  const kindIcon = TASK_KIND_ICON[task.kind];
  const done = task.status === "DONE";
  const cancelled = task.status === "CANCELLED";
  const open = task.status === "OPEN";
  const overdue = open && task.dueReached;
  // Until what it waits for is done, the task is not its assignee's yet — said in words, with the names, rather than
  // drawn as an ordinary open task.
  const waiting = task.status === "WAITING";
  const waitingFor = (task.waitingFor ?? []).map((w) => w.name ?? t("shared.anotherTask")).join(", ");
  const live = open || waiting;

  return (
    <li className="flex items-start gap-3 px-4 py-3" data-testid="task-row">
      {done ? (
        <Icon icon={CheckmarkCircle02Icon} className="mt-0.5 text-status-approved-icon" label={t("shared.done")} />
      ) : waiting ? (
        <Icon icon={HourglassIcon} className="mt-0.5 text-tertiary" label={t("taskList.waiting")} />
      ) : (
        <Icon icon={CircleIcon} className="mt-0.5 text-tertiary" label={cancelled ? t("taskList.cancelled") : t("taskList.open")} />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`font-medium ${cancelled ? "line-through text-tertiary" : waiting ? "text-tertiary" : ""}`}>{task.title}</span>
          <Badge variant="outline">
            <Icon icon={kindIcon} size="sm" className="size-3.5" />
            {t(`taskKind.${task.kind}`)}
          </Badge>
          {task.processType && <Badge variant="outline">{t(`processType.${task.processType}`)}</Badge>}
          {overdue && <StatusBadge status="pending" label={t("taskList.due")} size="sm" />}
          {cancelled && !signing && <Badge variant="outline">{t("taskList.cancelled")}</Badge>}
          {signing && <SigningPill envelope={signing} />}
          {waiting && (
            <Badge variant="outline" className="gap-1 text-tertiary">
              <Icon icon={HourglassIcon} size="sm" />
              {waitingFor ? t("taskList.waitingFor", { names: waitingFor }) : t("taskList.waiting")}
            </Badge>
          )}
        </div>
        {task.description && <p className="mt-1 whitespace-pre-wrap text-body text-tertiary"><TaskDescription task={task} /></p>}
        {signing && signing.status === "DECLINED" && (() => {
          const who = signing.signers.find((s) => s.status === "DECLINED");
          return (
            <p className="mt-1 text-hint text-status-declined-text">
              {who?.declineReason
                ? t("taskList.signingDeclined", { name: who.name, comment: who.declineReason })
                : t("taskList.signingDeclinedNoComment", { name: who?.name ?? "" })}
            </p>
          );
        })()}
        <p className="mt-1 text-hint text-tertiary">
          {[
            task.dueDate
              ? t(waiting ? "taskList.plannedFor" : "taskList.dueOn", { date: formatDisplayDate(task.dueDate, { style: "medium" }) })
              : null,
            showSubject && task.subject ? t("taskList.about", { name: task.subject.name ?? "" }) : null,
            showAssignee ? t("taskList.doneBy", { name: task.assignee?.name ?? t("shared.nobody") }) : null,
            !showAssignee && viewerId && task.assignee?.id && task.assignee.id !== viewerId
              ? t("taskList.onBehalfOf", { name: task.assignee.name ?? "" })
              : null,
            done && task.completedAt ? t("taskList.doneOn", { date: formatDisplayDate(task.completedAt, { style: "medium" }) }) : null,
          ].filter(Boolean).join(" · ")}
        </p>
        {task.kind === "FILL_FIELDS" && task.fields && (
          <p className="mt-1 text-hint text-tertiary">
            {task.fields.map((f, i) => (
              <span key={i}>
                {i > 0 ? ", " : null}
                {f.name ?? t("shared.field")}
                {f.filled ? (
                  <Icon icon={Tick02Icon} size="sm" label={t("shared.filled")} className="ml-1 inline-block size-3.5 align-middle text-success" />
                ) : null}
              </span>
            ))}
          </p>
        )}
        {(task.kind === "DOCUMENT" || requiresFile(task)) && task.category && (
          <p className="mt-1 text-hint text-tertiary">{t("taskList.fileIn", { category: task.category.name ?? t("taskList.namedCategory") })}</p>
        )}
        <TaskMaterials materials={task.materials ?? []} onOpenFile={openFile} />

        {open && (
          <TaskBody task={task} mine={mine} canComplete={canComplete} busy={busy} preview={preview}
            onCompleteAction={onCompleteAction} onChangedAction={onChangedAction} />
        )}
        {done && task.kind === "APPROVE_REVIEW" && mine && (
          <Link href={`/reviews/steps/by-task/${task.id}`} className="mt-2 block w-fit text-hint text-accent-text underline-offset-4 hover:underline">
            {t("taskList.seeReview")}
          </Link>
        )}
        {done && task.kind === "REVIEW" && mine && (
          <Link href={`/reviews/write/by-task/${task.id}`} className="mt-2 block w-fit text-hint text-accent-text underline-offset-4 hover:underline">
            {t("taskList.seeReview")}
          </Link>
        )}
        {done && task.kind === "QUESTIONNAIRE" && (
          <Link href={`/organization/people/${task.subject.id}/forms`} className="mt-2 block w-fit text-hint text-accent-text underline-offset-4 hover:underline">
            {t("taskList.seeAnswers")}
          </Link>
        )}

        {!preview && <button
          type="button"
          className="mt-2 inline-flex items-center gap-1 text-hint text-tertiary hover:text-primary"
          aria-expanded={commentsOpen}
          onClick={() => setCommentsOpen((o) => !o)}
        >
          <Icon icon={Message01Icon} size="sm" />
          {task.commentCount > 0 ? t("shared.commentsCount", { count: task.commentCount }) : t("taskList.comment")}
        </button>}
        {commentsOpen && (
          <TaskComments
            load={() => loadComments(task.id)}
            send={async (body) => {
              const res = await addTaskCommentAction({ id: task.id, body });
              if (res.status === ActionStatus.SUCCESS) await onChangedAction?.();
              return res;
            }}
          />
        )}
      </div>
      {live && !preview && (onEditAction || onCancelAction) && (
        <RowActionsMenu label={t("taskList.actions")} className="w-48">
          {onEditAction && (
            <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" className="text-tertiary" />} onClick={() => onEditAction(task)}>
              {t("taskList.editTask")}
            </RowAction>
          )}
          {onCancelAction && (
            <RowActionDestructive icon={<Icon icon={CancelCircleIcon} size="sm" />} onClick={() => onCancelAction(task)}>
              {t("shared.cancelTask")}
            </RowActionDestructive>
          )}
        </RowActionsMenu>
      )}
    </li>
  );
}

/** What an open task asks for, in the row. */
function TaskBody({ task, mine, canComplete, busy, preview, onCompleteAction, onChangedAction }: {
  task: Task;
  mine: boolean;
  canComplete: boolean;
  busy: boolean;
  preview?: boolean;
  onCompleteAction?: Props["onCompleteAction"];
  onChangedAction?: Props["onChangedAction"];
}) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const [file, setFile] = useState<File | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [tried, setTried] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const disabled = busy || working;
  // In a preview nothing acts, while the fields stay usable: the button says so when pressed.
  const previewed = () => {
    if (preview) explain(t("preview.nothingSent"));
    return Boolean(preview);
  };

  const run = async (body: () => Promise<void>) => {
    setWorking(true);
    setError(null);
    try {
      await body();
    } catch (e) {
      setError(messageForError(e));
    } finally {
      setWorking(false);
    }
  };

  /** Into the person's Documents, under the task's category: one place for files. */
  const upload = async (picked: File) =>
    documentService.uploadPersonalDocument({ userId: task.subject.id, file: picked, categoryId: task.category?.id ?? null });

  // A review is written on its own page and closes when it is submitted there.
  if (task.kind === "REVIEW") {
    if (!mine || preview) return null;
    return (
      <div className="mt-3">
        <Button asChild size="sm" variant="secondary">
          <Link href={`/reviews/write/by-task/${task.id}`} className="no-underline">{t("taskList.writeReview")}</Link>
        </Button>
      </div>
    );
  }

  // An automation's approval: decided here, by its approver or their delegate.
  if (task.kind === "APPROVE_AUTOMATION") {
    if (!mine || preview) return null;
    const decide = (approve: boolean) => run(async () => {
      const result = await decideAutomationApprovalAction({ taskId: task.id, approve });
      if (result.status === ActionStatus.ERROR) throw new Error(result.errorMessage ?? t("taskList.decisionNotSaved"));
      await onChangedAction?.();
    });
    return (
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={() => void decide(false)} disabled={disabled}>{t("taskList.decline")}</Button>
          <Button type="button" variant="approve" size="sm" onClick={() => void decide(true)} disabled={disabled}>{t("taskList.approve")}</Button>
        </div>
        <FormError message={error} />
      </div>
    );
  }

  // The steps of a review are done on their own pages, and close there.
  if (task.kind === "NOMINATE_PEERS" || task.kind === "APPROVE_PEERS" || task.kind === "APPROVE_REVIEW") {
    if (!mine || preview) return null;
    const label = task.kind === "NOMINATE_PEERS" ? t("taskList.nominatePeers") : task.kind === "APPROVE_PEERS" ? t("taskList.approvePeers") : t("taskList.openReview");
    return (
      <div className="mt-3">
        <Button asChild size="sm" variant="secondary">
          <Link href={`/reviews/steps/by-task/${task.id}`} className="no-underline">{label}</Link>
        </Button>
      </div>
    );
  }

  if (task.kind === "TODO" && requiresFile(task)) {
    if (!onCompleteAction || !canComplete) return null;
    return (
      <div className="mt-3 space-y-2">
        <FilePickButton file={file} disabled={disabled} onPickAction={setFile} />
        <FieldError>{tried && !file ? t("shared.pickFile") : null}</FieldError>
        <Button type="button" size="sm" variant="secondary" disabled={disabled}
          onClick={() => {
            setTried(true);
            if (!file || previewed()) return;
            void run(async () => {
              const doc = await upload(file);
              await onCompleteAction(task, doc.id);
            });
          }}
        >
          {t("shared.attachAndMarkDone")}
        </Button>
        <FormError message={error} />
      </div>
    );
  }

  if (task.kind === "TODO" || task.kind === "ACKNOWLEDGE") {
    // An acknowledgement is only its assignee's to give; somebody else sees it waiting for them.
    if (task.kind === "ACKNOWLEDGE" && !mine) {
      return <p className="mt-2 text-hint text-tertiary">{t("taskList.waitingRead", { name: task.assignee?.name ?? t("shared.itsAssignee") })}</p>;
    }
    if (!onCompleteAction || !canComplete) return null;
    return (
      <div className="mt-3">
        <Button glyph="complete" type="button" size="sm" variant="secondary" disabled={disabled}
          onClick={() => !previewed() && run(async () => { await onCompleteAction(task); })}>
          {task.kind === "ACKNOWLEDGE" ? t("shared.iHaveReadIt") : t("shared.markDone")}
        </Button>
        <FormError message={error} />
      </div>
    );
  }

  if (task.kind === "DOCUMENT") {
    return (
      <div className="mt-3 space-y-2">
        <FilePickButton file={file} disabled={disabled} onPickAction={setFile} />
        <FieldError>{tried && !file ? t("shared.pickFile") : null}</FieldError>
        <Button type="button" size="sm" variant="secondary" disabled={disabled}
          onClick={() => {
            setTried(true);
            if (!file || previewed()) return;
            void run(async () => {
              const doc = await upload(file);
              // With no category the file closes the task itself; with one, its arrival does (the listener).
              if (!task.category && onCompleteAction) await onCompleteAction(task, doc.id);
              else await onChangedAction?.();
            });
          }}
        >
          {tCommon("actions.upload")}
        </Button>
        <FormError message={error} />
      </div>
    );
  }

  if (task.kind === "FILL_FIELDS") {
    const fields = homeAddressFirst(task.fields ?? []);
    const noCountry = fields.some((f) => lacksCountry(f, values[f.id]));
    if (!canFillInPlace(fields)) {
      return (
        <Button size="sm" variant="secondary" className="mt-3" asChild>
          <Link href={`/organization/people/${task.subject.id}/personal`}>{t("taskList.fillOnProfile")}</Link>
        </Button>
      );
    }
    return (
      <div className="mt-3 space-y-3">
        {fields.map((f) => (
          <TaskFieldInput key={f.id}
            field={{ ...f, isFilled: f.filled }}
            value={values[f.id]}
            onChange={(v) => setValues((all) => ({ ...all, [f.id]: v }))}
            disabled={disabled}
            grouped={fields.length > 1}
            error={tried && lacksCountry(f, values[f.id]) ? t("shared.pickCountry") : null}
          />
        ))}
        <FieldError>{tried && !noCountry && Object.keys(values).length === 0 ? t("shared.fillSomething") : null}</FieldError>
        <Button type="button" size="sm" variant="secondary" disabled={disabled}
          onClick={() => {
            setTried(true);
            if (noCountry || Object.keys(values).length === 0 || previewed()) return;
            void run(async () => {
              const res = await updateUserAttributesAction({ userId: task.subject.id, values });
              if (res.status !== ActionStatus.SUCCESS) {
                setError(res.errorMessage ?? null);
                return;
              }
              setValues({});
              setTried(false);
              await onChangedAction?.();
            });
          }}
        >
          {tCommon("actions.save")}
        </Button>
        <FormError message={error} />
      </div>
    );
  }

  // A questionnaire: only its assignee answers, once.
  if (!mine) {
    return <p className="mt-2 text-hint text-tertiary">{t("taskList.waitingAnswer", { name: task.assignee?.name ?? t("shared.itsAssignee") })}</p>;
  }
  if (preview || !task.formRecipientId) {
    return (
      <Button type="button" size="sm" variant="secondary" className="mt-3" onClick={() => previewed()} disabled={!preview}>
        {t("taskList.answer")}
      </Button>
    );
  }
  // The form is answered on its own page, the same one the Inbox and the email open.
  return (
    <Button asChild size="sm" variant="secondary" className="mt-3">
      <Link href={`/forms/answer/${task.formRecipientId}`} className="no-underline">{t("taskList.answer")}</Link>
    </Button>
  );
}

async function loadComments(taskId: string): Promise<{ status: ActionStatus; data?: TaskComment[]; errorMessage?: string }> {
  try {
    return { status: ActionStatus.SUCCESS, data: await internalApiClient.get<TaskComment[]>(`/tasks/${taskId}/comments`) };
  } catch (e) {
    return { status: ActionStatus.ERROR, errorMessage: messageForError(e) };
  }
}

/** Opens a material file a task carries — the task window reuses it. */
export async function openFile(material: Material) {
  if (!material.fileId) return;
  try {
    const res = await internalApiClient.fetch(`/lifecycle/files/${material.fileId}/download`, { method: "GET" });
    saveBlob(await res.blob(), material.name ?? "file");
  } catch (e) {
    showError(e);
  }
}

/** Shown beside a task the person it goes to cannot do as things stand. */
export function AccessWarning({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-hint text-status-pending-text">
      <Icon icon={Alert02Icon} size="sm" />
      {text}
    </span>
  );
}
