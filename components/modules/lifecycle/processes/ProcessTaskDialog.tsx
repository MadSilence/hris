"use client";

import React, { useEffect, useState, useRef } from "react";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/desact/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/desact/select";
import { RequiredLabel, OptionalMark } from "@/components/ui/RequiredLabel";
import { DatePicker } from "@/components/ui/DatePicker";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { FormError } from "@/components/feedback/FormError";
import { InlineAlert } from "@/components/desact/alert";
import { ActionStatus } from "@/components/models/ActionStatus";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { addProcessTaskAction, updateProcessTaskAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { TaskKindConfigFields } from "@/components/modules/lifecycle/templates/canvas/TaskKindConfigFields";
import { assigneeKindText } from "@/components/modules/lifecycle/i18n";
import {
  ASSIGNEE_KINDS,
  EDITABLE_TASK_KINDS,
  type Material,
  type Process,
  type Task,
  type TaskKind,
  type TemplateAssigneeKind,
} from "@/models/lifecycle";

type Props = {
  process: Process;
  /** The task being changed; null to add one. */
  task: Task | null;
  open: boolean;
  onCloseAction: () => void;
  onSavedAction: () => void | Promise<void>;
};

type Form = {
  title: string;
  description: string;
  kind: TaskKind;
  dueDate: string;
  assigneeKind: TemplateAssigneeKind;
  assignee: PickedUser | null;
  attributeIds: string[];
  categoryId: string | null;
  materials: Material[];
  formId: string | null;
  /** SIGN: the template made and sent when the task is added. */
  templateId: string | null;
};

const formOf = (process: Process, task: Task | null): Form => ({
  title: task?.title ?? "",
  description: task?.description ?? "",
  kind: task?.kind ?? "TODO",
  dueDate: task?.dueDate ?? process.anchorDate,
  assigneeKind: task && task.assigneeKind !== "LINE_MANAGER" ? task.assigneeKind : "SPECIFIC_USER",
  assignee: task?.assigneeKind === "SPECIFIC_USER" && task.assignee
    ? { id: task.assignee.id, firstName: task.assignee.name ?? "" } : null,
  attributeIds: [],
  categoryId: null,
  materials: [],
  formId: null,
  templateId: null,
});

/**
 * One task of a running process, added or changed. Its date is a day on
 * the calendar; the backend keeps it as an offset from the process's date, so moving that date moves this task
 * with the others. A new task follows the template's rules; a changed one keeps its kind and what it asks for.
 */
export function ProcessTaskDialog({ process, task, open, onCloseAction, onSavedAction }: Props) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const adding = task === null;
  const [form, setForm] = useState<Form>(() => formOf(process, task));
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const [initial, setInitial] = useState<Form>(form);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  useEffect(() => {
    if (!open) return;
    const next = formOf(process, task);
    setForm(next);
    setInitial(next);
    setError(null);
    setConfirmingCancel(false);
  }, [open, process, task]);

  // A change answers the complaint it was made for ("Pick a document"), so the old one does not linger beside it.
  const patch = (p: Partial<Form>) => {
    setError(null);
    setForm((f) => ({ ...f, ...p }));
  };
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const requestClose = () => {
    if (busy) return;
    if (dirty) {
      setConfirmingCancel(true);
      return;
    }
    onCloseAction();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.title.trim()) return setError(t("processTask.giveTitle"));
    if (form.kind === "SIGN" && !form.templateId) return setError(t("addTask.pickDocument"));
    if (form.kind !== "SIGN" && form.assigneeKind === "SPECIFIC_USER" && !form.assignee) return setError(t("processTask.chooseAssignee"));
    setBusy(true);
    try {
      const assigneeUserId = form.assigneeKind === "SPECIFIC_USER" ? form.assignee?.id ?? null : null;
      const res = adding
        ? await addProcessTaskAction({
          id: process.id,
          body: {
            kind: form.kind,
            title: form.title.trim(),
            description: form.description.trim() || null,
            dueDate: form.dueDate || null,
            // A Sign task is the person's own: who signs after them is the template's.
            assigneeKind: form.kind === "SIGN" ? "TARGET" : form.assigneeKind,
            assigneeUserId: form.kind === "SIGN" ? null : assigneeUserId,
            config: {
              attributeIds: form.attributeIds,
              categoryId: form.categoryId,
              materials: form.materials.length ? form.materials : null,
              formId: form.kind === "QUESTIONNAIRE" ? form.formId : null,
              ...(form.kind === "SIGN" ? { templateId: form.templateId } : {}),
            },
          },
        })
        : await updateProcessTaskAction({
          id: process.id,
          taskId: task.id,
          body: {
            title: form.title.trim(),
            description: form.description,
            dueDate: form.dueDate || null,
            assigneeKind: form.assigneeKind,
            assigneeUserId,
          },
        });
      if (res.status !== ActionStatus.SUCCESS) {
        setError(res.errorMessage ?? fallbackErrorMessage());
        return;
      }
      await onSavedAction();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => { if (!v) requestClose(); }}>
        <DialogContent ref={leaveFormRef} className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{adding ? t("shared.addTask") : t("processTask.editTask")}</DialogTitle>
              <DialogDescription>
                {adding ? t("processTask.addDescription") : t("processTask.editDescription")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <RequiredLabel htmlFor="process-task-title" required>{t("shared.title")}</RequiredLabel>
              <Input id="process-task-title" value={form.title} disabled={busy} onChange={(e) => patch({ title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="process-task-description">{tCommon("fields.description")}<OptionalMark /></Label>
              <Textarea id="process-task-description" value={form.description} disabled={busy}
                onChange={(e) => patch({ description: e.target.value })} />
            </div>

            {adding && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="process-task-kind">{t("shared.kind")}</Label>
                  <Select value={form.kind} disabled={busy}
                    onValueChange={(v) => patch({ kind: v as TaskKind, categoryId: null, attributeIds: [], formId: null, templateId: null })}>
                    <SelectTrigger id="process-task-kind"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {/* Sign too — its document is sent as soon as it is added. */}
                      {EDITABLE_TASK_KINDS.map((k) => (
                        <SelectItem key={k} value={k}>{t(`taskKind.${k}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <TaskKindConfigFields
                  idPrefix="process-task"
                  kind={form.kind}
                  type={process.type}
                  attributeIds={form.attributeIds}
                  categoryId={form.categoryId}
                  materials={form.materials}
                  formId={form.formId}
                  templateId={form.templateId}
                  disabled={busy}
                  onChange={(p) => patch(p)}
                />
              </>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="process-task-due">{t("processTask.due")}<OptionalMark /></Label>
              <DatePicker id="process-task-due" value={form.dueDate} onChange={(v) => patch({ dueDate: v })} disabled={busy} ariaLabel={t("processTask.due")} />
            </div>

            {/* A Sign task is always the person's own: nobody else is asked to do it. */}
            {form.kind !== "SIGN" && (
            <div className="space-y-1.5">
              <Label htmlFor="process-task-assignee">{t("shared.doneBy")}</Label>
              <Select value={form.assigneeKind} disabled={busy}
                onValueChange={(v) => patch({ assigneeKind: v as TemplateAssigneeKind })}>
                <SelectTrigger id="process-task-assignee"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ASSIGNEE_KINDS.map((k) => (
                    <SelectItem key={k} value={k}>{assigneeKindText(t, k, process.type)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.assigneeKind === "SPECIFIC_USER" && (
                <UserPickerField value={form.assignee} onChange={(u) => patch({ assignee: u })} disabled={busy} />
              )}
            </div>
            )}
            {process.confidential && <InlineAlert tone="pending">{t("processTask.confidential")}</InlineAlert>}

            <FormError message={error} />
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={requestClose} disabled={busy}>{tCommon("actions.cancel")}</Button>
              <Button type="submit" disabled={busy} loading={busy} loadingLabel={tCommon("actions.saving")}>{adding ? t("shared.addTask") : tCommon("actions.save")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        onSaveAction={() => submitFormIn(leaveFormRef)}
        isOpen={confirmingCancel}
        onCancelAction={() => setConfirmingCancel(false)}
        onConfirmAction={() => {
          setConfirmingCancel(false);
          onCloseAction();
        }}
      />
    </>
  );
}
