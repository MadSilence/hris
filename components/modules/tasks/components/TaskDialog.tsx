"use client";

import { PersonName } from "@/components/ui/PersonName";
import { daysBetween } from "@/lib/date";
import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Alert02Icon, ArrowDown01Icon, Cancel01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { showSuccess } from "@/lib/errors/errorToast";
import { InlineAlert } from "@/components/desact/alert";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { cn } from "@/lib/cn";
import { ActionStatus } from "@/components/models/ActionStatus";
import { fillInDetailsHref } from "@/models/profileChanges";
import { errorCodes } from "@/lib/errors/codes";
import { hasMessageForCode, messageForCode, messageForError } from "@/lib/errors/errorMessages";
import { requiresFile, type Ref, type Task } from "@/models/lifecycle";
import type { PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { documentService } from "@/components/modules/personalDocuments/services/documentService";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { useFieldNames } from "@/components/modules/profileChanges/hooks";
import { decideAutomationApprovalAction } from "@/components/modules/automations/actions/automationActions";
import { FilePickButton } from "@/components/modules/lifecycle/shared/FilePickButton";
import { isEmptyValue } from "@/models/attribute/attributeValue";
import { TaskFieldInput, canFillInPlace, homeAddressFirst, lacksCountry } from "@/components/modules/lifecycle/tasks/TaskFieldInput";
import { TaskMaterials } from "@/components/modules/lifecycle/tasks/TaskMaterials";
import { openMaterialFile } from "@/components/modules/lifecycle/tasks/openMaterialFile";
import { isLate } from "../lib/buckets";
import { useTaskDates } from "../lib/taskDates";
import { MoveDueMenu } from "./MoveDueMenu";
import { PersonMenu } from "./PersonMenu";
import { PROCESS_VISUALS } from "@/lib/processVisuals";
import { SOURCE_ICON, firstNameOf, useSourceLabel } from "./TaskPieces";
import { SendReminderButton, TaskResult, useResultPill } from "./TaskResult";
import { TaskDescription } from "./TaskDescription";

/** What the reader may change about the task here; a process passes its capabilities, elsewhere the task's own. */
export type TaskWindowCan = { moveDue: boolean; reassign: boolean; cancel: boolean };

type Props = {
  task: Task | null;
  today: string;
  /** The reader: on their own task the person is read-only, and a signing opens to sign. */
  viewerId: string | null | undefined;
  onClose: () => void;
  /** Done: held with Undo; resolves false when refused, which the window then says in its own red line. */
  onComplete: (task: Task, documentId?: string | null) => Promise<boolean>;
  /** Something was done in place that closes the task by itself — fields saved, a file uploaded, answers sent. */
  onChanged: () => Promise<unknown>;
  /** Opens another task of the list in this window — the one a waiting task waits for. */
  onOpenTask?: (id: string) => void;
  /** Moves its date — "Move to" on the date when `can.moveDue`. Resolves false when refused (already shown). */
  onMoveDue?: (task: Task, dueDate: string) => Promise<boolean>;
  /** Gives it to somebody else — the people menu on the name when `can.reassign`. */
  onReassign?: (task: Task, person: PickedUser) => Promise<boolean>;
  /** Cancels it — the red button on the left when `can.cancel`. */
  onCancelTask?: (task: Task) => Promise<boolean>;
  /** Deletes one added by hand: held with Undo; resolves false when refused. */
  onDelete?: (task: Task) => Promise<boolean>;
  can?: TaskWindowCan;
};

/**
 * The one task window, wherever a task is opened — a process's board, the Tasks page, a profile's Tasks: where it
 * comes from, the title, what it is for, its facts (Due, Who does it or About) and what it produced. The date and
 * the person change in place for whoever may; doing the task is the one primary.
 */
export const TaskDialog: React.FC<Props> = (props) => (
  <Dialog open={props.task !== null} onOpenChange={(open) => !open && props.onClose()}>
    {props.task && (
      <DialogContent frame="simple" hideClose className="sm:max-w-[560px]" aria-describedby={undefined}>
        <TaskWindowBody key={props.task.id} {...props} task={props.task} />
      </DialogContent>
    )}
  </Dialog>
);

const TaskWindowBody: React.FC<Omit<Props, "task"> & { task: Task }> = ({
  task, today, viewerId, onClose, onComplete, onChanged, onOpenTask, onMoveDue, onReassign, onCancelTask, onDelete, can,
}) => {
  const t = useTranslations("tasks");
  const tLifecycle = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const dates = useTaskDates();
  const sourceLabel = useSourceLabel();
  const resultPill = useResultPill();
  const { savedWaiting } = useFieldNames();
  const source = task.processType ? tLifecycle(`processType.${task.processType}`) : sourceLabel(task.source);
  const sourceIcon = task.processType ? PROCESS_VISUALS[task.processType].icon : SOURCE_ICON[task.source ?? "MANUAL"];
  const waiting = task.status === "WAITING";
  const live = task.status === "OPEN" || waiting;
  const late = isLate(task, today);
  const [working, setWorking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [tried, setTried] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [values, setValues] = React.useState<Record<string, unknown>>({});

  const allowed: TaskWindowCan = can ?? { moveDue: Boolean(task.canMoveDue), reassign: false, cancel: false };
  const mayMove = live && allowed.moveDue && Boolean(onMoveDue);
  // Nobody signs for somebody else.
  const mayReassign = live && task.kind !== "SIGN" && allowed.reassign && Boolean(onReassign);
  const mayCancel = live && allowed.cancel && Boolean(onCancelTask);
  const mayDelete = Boolean(task.canDelete) && Boolean(onDelete);
  const mineToDo = Boolean(task.canComplete) && !waiting && task.status === "OPEN";
  const own = Boolean(viewerId) && task.assignee?.id === viewerId;
  const left = Boolean(task.assignee?.left);
  const leftOn = task.assignee?.leftOn ?? null;
  const blocked = Boolean(task.assignee?.blocked);

  const run = async (body: () => Promise<boolean | void>, failed = t("window.failed")) => {
    setWorking(true);
    setError(null);
    try {
      const ok = await body();
      if (ok === false) setError(failed);
    } catch (e) {
      setError(messageForError(e) || failed);
    } finally {
      setWorking(false);
    }
  };

  const markDone = (documentId?: string | null) =>
    run(async () => {
      const ok = await onComplete(task, documentId);
      if (ok) onClose();
      return ok;
    });

  const upload = (picked: File) =>
    documentService.uploadPersonalDocument({ userId: task.subject.id, file: picked, categoryId: task.category?.id ?? null });

  // Null: nothing to press here.
  let primary: React.ReactNode = null;
  let body: React.ReactNode = null;

  if (mineToDo) {
    if (task.source === "DETAILS") {
      // Some of what was asked may need approval, and some is not a field of the task: the person's own page has the window.
      primary = own && (
        <Button asChild>
          <Link href={fillInDetailsHref(task.subject.id)} className="no-underline">{t("window.fillIn")}</Link>
        </Button>
      );
    } else if (task.kind === "FILL_FIELDS") {
      const fields = homeAddressFirst((task.fields ?? []).filter((f) => !f.filled));
      if (!canFillInPlace(task.fields ?? [])) {
        // Nothing required is left: the optional rest may stay blank.
        const nothingOwed = fields.every((f) => !f.isRequired && f.systemKey !== "HOME_ADDRESS");
        primary = (
          <span className="flex gap-2">
            <Button asChild variant={nothingOwed ? "secondary" : undefined}>
              <Link href={`/organization/people/${task.subject.id}/personal`} className="no-underline">{tLifecycle("taskList.fillOnProfile")}</Link>
            </Button>
            {nothingOwed && (
              <Button glyph="complete" type="button" loading={working} onClick={() => void markDone()}>{t("window.markDone")}</Button>
            )}
          </span>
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
                  grouped={fields.length > 1}
                  error={tried && lacksCountry(f, values[f.id]) ? t("window.pickCountry") : null}
                />
                <FieldError>{tried && !lacksCountry(f, values[f.id]) && f.isRequired && isEmptyValue(values[f.id]) ? t("window.fillThis") : null}</FieldError>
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
              if (fields.some((f) => lacksCountry(f, values[f.id]) || (f.isRequired && isEmptyValue(values[f.id])))) return;
              const leftBlank = fields.some((f) => isEmptyValue(values[f.id]));
              void run(async () => {
                if (Object.keys(values).length > 0) {
                  const res = await updateUserAction({ userId: task.subject.id, attributes: values });
                  if (res.status !== ActionStatus.SUCCESS) {
                    setError(res.errorMessage ?? t("window.failed"));
                    return;
                  }
                }
                const waits = fields.filter((f) => f.asks && !isEmptyValue(values[f.id]));
                const sayWaiting = () => showSuccess(savedWaiting(waits.map((f) => ({ label: f.name ?? "", systemKey: f.systemKey }))));
                if (leftBlank) {
                  if (waits.length > 0) sayWaiting();
                  const ok = await onComplete(task);
                  if (ok) onClose();
                  return ok;
                }
                // Every field given is what closes the task (the server's listener) — there is nothing to undo here.
                if (waits.length > 0) sayWaiting();
                else showSuccess(t("toast.done"));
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
    } else if (task.kind === "QUESTIONNAIRE" && task.formRecipientId && own) {
      // The form has a page of its own, with room for every question; the task closes when it is submitted there.
      primary = (
        <Button asChild>
          <Link href={`/forms/answer/${task.formRecipientId}`} className="no-underline">{tLifecycle("taskList.answer")}</Link>
        </Button>
      );
    } else if (task.kind === "SIGN" && task.envelopeId && own) {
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

  // Somebody else's signing: the reader can only nudge the signer.
  if (!primary && task.kind === "SIGN" && task.envelopeId && task.status === "OPEN" && !own) {
    primary = <SendReminderButton envelopeId={task.envelopeId} />;
  }

  const firstWaitedFor = task.waitingFor[0];
  const pill = late
    ? { tone: "late" as const, text: t("window.late", { count: daysBetween(task.dueDate ?? today, today) }) }
    : resultPill(task);

  const dueValue = (
    <span className="font-medium text-primary">{task.dueDate ? dates.due(task.dueDate) : t("comingUp.noDate")}</span>
  );

  // The same label for everyone; on the reader's own task it is read-only, since nobody hands their own task on here.
  const whoLabel = task.kind === "SIGN" ? t("facts.whoSigns") : t("facts.who");
  const whoPerson: Ref | null = task.assignee;
  // Inside the reassign menu's button the name stays plain: a link cannot sit in a button.
  const whoValueOf = (linked: boolean) => (
    <span className="flex min-w-0 items-center gap-2">
      <PersonAvatar name={whoPerson?.name ?? ""} avatarUrl={whoPerson?.avatarUrl ?? null} size={22} className="shrink-0" />
      <PersonName
        id={whoPerson?.id}
        linked={linked}
        className={cn("min-w-0 font-medium break-words", left && !own ? "text-tertiary" : "text-primary")}
      >
        {whoPerson?.name ?? tLifecycle("shared.nobody")}
      </PersonName>
    </span>
  );

  const title = (
    <DialogTitle className={cn("min-w-0 font-heading text-task-title break-words", waiting ? "text-tertiary" : "text-primary")}>
      {task.title}
    </DialogTitle>
  );
  const close = (
    <DialogClose className="grid size-8 shrink-0 place-items-center rounded-control text-tertiary hover:bg-mist hover:text-primary">
      <Icon icon={Cancel01Icon} />
      <span className="sr-only">{tCommon("actions.close")}</span>
    </DialogClose>
  );
  const goesTo = task.kind === "DOCUMENT" || task.kind === "TODO" ? task.category : null;

  return (
    <>
      {source ? (
        <>
          <div className="flex h-8 items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-1.5 text-body font-medium text-secondary">
              <Icon icon={sourceIcon} size="sm" className="shrink-0" />
              <span className="truncate">{source}</span>
            </span>
            {close}
          </div>
          <div className="mt-2.5">{title}</div>
        </>
      ) : (
        <div className="flex items-start justify-between gap-3">
          {title}
          {close}
        </div>
      )}
      {task.description && (
        <DialogDescription className="mt-2 text-task-body whitespace-pre-wrap text-secondary"><TaskDescription task={task} onFilled={onChanged} /></DialogDescription>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-body leading-6 text-tertiary">
        <span className="flex flex-wrap items-center gap-x-1.5">
          <span>{t("facts.due")}</span>
          <span className="flex flex-wrap items-center gap-x-3">
            {mayMove && onMoveDue ? (
              <MoveDueMenu
                today={today}
                current={task.dueDate}
                align="start"
                onMove={(date) => void run(async () => onMoveDue(task, date))}
                trigger={
                  <button type="button" className="flex items-center gap-1.5 rounded-control outline-none focus-visible:shadow-focus" aria-label={t("card.moveDue")}>
                    {dueValue}
                    <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
                  </button>
                }
              />
            ) : dueValue}
            {pill && <ResultPill tone={pill.tone}>{pill.text}</ResultPill>}
          </span>
        </span>
        <span aria-hidden>·</span>
        <span className="flex max-w-full min-w-0 items-center gap-1.5">
          <span className="shrink-0">{whoLabel}</span>
          <span className="flex min-w-0 items-center gap-3">
            {mayReassign && onReassign && !own ? (
              <PersonMenu
                selectedId={task.assignee?.id}
                onPick={(person) => void run(async () => onReassign(task, person))}
                trigger={
                  <button type="button" className="flex min-w-0 items-center gap-1.5 rounded-control text-left outline-none focus-visible:shadow-focus" aria-label={t("window.changeWho")}>
                    {whoValueOf(false)}
                    <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
                  </button>
                }
              />
            ) : whoValueOf(true)}
            {left && !own && (
              <ResultPill tone="neutral">{leftOn ? t("window.left", { date: dates.due(leftOn) }) : t("window.leftUndated")}</ResultPill>
            )}
            {blocked && !own && <ResultPill tone="neutral">{t("window.blocked")}</ResultPill>}
          </span>
        </span>
        {goesTo && (
          <span className="flex basis-full items-center gap-1.5">
            <span className="shrink-0">{t("facts.goesTo")}</span>
            <span className="min-w-0 font-medium break-words text-primary">{t("window.documentsPath", { category: goesTo.name ?? "" })}</span>
          </span>
        )}
        {task.dueMovedFrom && (
          <span className="basis-full text-hint">
            {t("window.movedFrom", { date: dates.due(task.dueMovedFrom), name: task.assignee?.name ?? "" })}
          </span>
        )}
        {left && !own && live && (
          <span className="basis-full text-hint text-status-pending-text">{t("window.leftPick", { name: firstNameOf(task.assignee) })}</span>
        )}
        {blocked && !own && mayReassign && (
          <span className="basis-full text-hint text-status-pending-text">{t("window.blockedPick", { name: firstNameOf(task.assignee) })}</span>
        )}
      </div>

      <TaskResult task={task} viewerOwns={own} />
      {(task.materials ?? []).length > 0 && (
        <div className="mt-6"><TaskMaterials materials={task.materials} onOpenFile={openMaterialFile} /></div>
      )}
      {waiting && firstWaitedFor && (
        <p className="mt-6 rounded-tint bg-mist px-3.5 py-3 text-body text-secondary">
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
      {task.sendProblem && (
        <InlineAlert
          tone="pending"
          icon={Alert02Icon}
          className="mt-6"
          title={task.kind === "SIGN" ? t("window.notSentToSign") : t("window.noForm")}
        >
          <p>
            {hasMessageForCode(task.sendProblem.code)
              ? messageForCode(task.sendProblem.code, undefined, task.sendProblem.params)
              : t("window.notSentFault")}
          </p>
          {task.kind === "SIGN"
            ? mayCancel && <p>{t("window.notSentToSignNext")}</p>
            : task.sendProblem.code !== errorCodes.form.FORM_NOT_FOUND && <p>{t("window.noFormNext")}</p>}
        </InlineAlert>
      )}
      {body && <div className="mt-6">{body}</div>}
      <FormError message={error} className="mt-4" />
      {(primary || mayCancel || mayDelete) && (
        <div className="mt-8 flex items-center gap-2">
          {mayDelete && onDelete && (
            <Button
              type="button"
              variant="ghost"
              // Its icon stands under the first letter of the text above.
              className="-ml-3 px-3 text-danger-text"
              disabled={working}
              onClick={() =>
                void run(async () => {
                  const ok = await onDelete(task);
                  if (ok) onClose();
                  return ok;
                }, t("window.deleteFailed"))
              }
            >
              <Icon icon={Delete02Icon} size="sm" />
              {t("window.delete")}
            </Button>
          )}
          {mayCancel && onCancelTask && (
            <Button
              type="button"
              variant="ghost"
              className="text-danger-text"
              disabled={working}
              onClick={() =>
                void run(async () => {
                  const ok = await onCancelTask(task);
                  if (ok) onClose();
                  return ok;
                })
              }
            >
              {t("window.cancelTask")}
            </Button>
          )}
          <span className="flex-1" />
          {primary}
        </div>
      )}
    </>
  );
};

/** A small state beside the date: late in amber, done in green, waiting on somebody, or plain grey. */
export const ResultPill: React.FC<{ tone: "late" | "done" | "waiting" | "neutral"; children: React.ReactNode }> = ({ tone, children }) => (
  <span
    className={cn(
      "inline-flex h-6 items-center rounded-pill px-2.5 text-hint font-semibold whitespace-nowrap",
      tone === "late" || tone === "waiting"
        ? "bg-status-pending-bg text-status-pending-text"
        : tone === "done"
          ? "bg-status-approved-bg text-status-approved-text"
          : "bg-mist text-secondary",
    )}
  >
    {children}
  </span>
);
