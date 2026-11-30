"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { showSuccess } from "@/lib/errors/errorToast";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { DatePicker } from "@/components/ui/DatePicker";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { ActionStatus } from "@/components/models/ActionStatus";
import { createTaskAction } from "@/components/modules/lifecycle/actions/lifecycleActions";

/** A person the window starts from: the profile's person, or the reader. */
export type AddTaskPerson = { id: string; name: string; firstName?: string | null; avatarUrl?: string | null };

type Fields = { title: string; subject: PickedUser | null; assignee: PickedUser | null; dueDate: string };
type FieldKey = "title" | "subjectUserId" | "assigneeUserId" | "dueDate";
export type AddTaskErrors = Partial<Record<FieldKey, string>>;

/** What the form refuses before it is sent — each empty field says how to fix it (TN2); the button is never disabled. */
export const validateAddTask = (
  fields: Pick<Fields, "title" | "subject" | "dueDate">,
  words: { title: string; due: string; about: string },
): AddTaskErrors => {
  const errors: AddTaskErrors = {};
  if (!fields.title.trim()) errors.title = words.title;
  if (!fields.subject) errors.subjectUserId = words.about;
  if (!fields.dueDate) errors.dueDate = words.due;
  return errors;
};

const picked = (person: AddTaskPerson, label?: string): PickedUser => {
  // The field shows first + last as the server wrote them ("Anna Miller", "Emma Brown (you)"); split at the first
  // space so a face without a photo keeps both initials (walk 2026-11-30: "Ulia Tykoon (you)" drew "U").
  const shown = label ?? person.name;
  const first = shown.split(" ")[0] ?? shown;
  return { id: person.id, firstName: first, lastName: shown.slice(first.length).trim(), avatarUrl: person.avatarUrl ?? null };
};

/**
 * Add task (TL4, TN2, TN3, TO2; tasks-page TP4): the simple window, 520 / radius 24, title 22/30.
 *
 * - **On a profile** — "Add a task for Anna": Task · Who does it (Anna by default, anyone can be picked) · Due.
 * - **On the page** — "Add a task": Task · **About** (pick a person; "The task shows on this person's profile.") ·
 *   Who does it (you by default, "Emma Brown (you)") · Due.
 * - **One's own** (`own`: one's own profile without the right, or an employee's page) — "Add a task": Task + Due; it is
 *   theirs, about themselves.
 *
 * Due is the one date field with Today only — it is required, so no Clear. No note field. Cancel asks first when
 * something was typed. Added → the window closes, "Task added", and `onAdded` gets the new id (the card lands with a
 * ring).
 */
export const AddTaskDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onAdded: (id: string) => void;
  viewer: AddTaskPerson;
  /** The profile's person; absent on the page, where the window asks About. */
  subject?: AddTaskPerson | null;
  own?: boolean;
}> = ({ open, onClose, onAdded, viewer, subject, own = false }) => {
  const t = useTranslations("tasks");
  const onPage = !subject && !own;
  const you = picked(viewer, t("add.you", { name: viewer.name }));
  const initial = React.useCallback(
    (): Fields => ({
      title: "",
      subject: own ? picked(viewer) : subject ? picked(subject) : null,
      assignee: own ? null : subject ? (subject.id === viewer.id ? you : picked(subject)) : you,
      dueDate: "",
    }),
    // `you` follows `viewer`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [own, subject, viewer],
  );
  const [fields, setFields] = React.useState<Fields>(initial);
  const [errors, setErrors] = React.useState<AddTaskErrors>({});
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setFields(initial());
    setErrors({});
    setError(null);
    setConfirming(false);
  }, [open, initial]);

  const dirty = fields.title.trim() !== "" || fields.dueDate !== "" || (onPage && fields.subject !== null);
  const requestClose = () => {
    if (busy) return;
    if (dirty) setConfirming(true);
    else onClose();
  };

  const set = <K extends keyof Fields>(key: K, value: Fields[K], errorKey: FieldKey) => {
    setFields((now) => ({ ...now, [key]: value }));
    setErrors((now) => ({ ...now, [errorKey]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const found = validateAddTask(fields, { title: t("add.titleRequired"), due: t("add.dueRequired"), about: t("add.aboutRequired") });
    setErrors(found);
    if (Object.keys(found).length > 0 || !fields.subject) return;
    setBusy(true);
    try {
      const res = await createTaskAction({
        title: fields.title.trim(),
        subjectUserId: fields.subject.id,
        // Null is the writer — oneself, and anybody picking themselves.
        assigneeUserId: own || !fields.assignee || fields.assignee.id === viewer.id ? null : fields.assignee.id,
        dueDate: fields.dueDate,
      });
      if (res.status !== ActionStatus.SUCCESS || !res.data) {
        const fieldErrors = (res.fieldErrors ?? {}) as AddTaskErrors;
        if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
        else setError(res.errorMessage ?? null);
        return;
      }
      showSuccess(t("toast.added"));
      onAdded(res.data.id);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const title = own || onPage || !subject ? t("add.title") : t("add.titleFor", { name: subject.firstName || subject.name.split(" ")[0] });

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && requestClose()}>
        <DialogContent frame="simple" className="p-6" aria-describedby={undefined}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <DialogTitle className="pr-8">{title}</DialogTitle>

            <div className="flex flex-col gap-1.5">
              <RequiredLabel htmlFor="add-task-title" required>{t("add.task")}</RequiredLabel>
              <Input
                id="add-task-title"
                autoFocus
                value={fields.title}
                placeholder={t("add.taskPlaceholder")}
                aria-invalid={errors.title ? true : undefined}
                onChange={(e) => set("title", e.target.value, "title")}
              />
              <FieldError>{errors.title ?? null}</FieldError>
            </div>

            {onPage && (
              <div className="flex flex-col gap-1.5">
                <RequiredLabel htmlFor="add-task-about" required>{t("add.about")}</RequiredLabel>
                <UserPickerField
                  id="add-task-about"
                  value={fields.subject}
                  allowClear={false}
                  placeholder={t("add.aboutPlaceholder")}
                  onChange={(person) => set("subject", person, "subjectUserId")}
                />
                {errors.subjectUserId ? (
                  <FieldError>{errors.subjectUserId}</FieldError>
                ) : (
                  <p className="text-hint text-tertiary">{t("add.aboutHint")}</p>
                )}
              </div>
            )}

            <div className={own ? "flex flex-col gap-1.5" : "grid grid-cols-2 gap-3"}>
              {!own && (
                <div className="flex min-w-0 flex-col gap-1.5">
                  <RequiredLabel htmlFor="add-task-who" required>{t("add.who")}</RequiredLabel>
                  <UserPickerField
                    id="add-task-who"
                    value={fields.assignee}
                    allowClear={false}
                    onChange={(person) => set("assignee", person && person.id === viewer.id ? you : person, "assigneeUserId")}
                  />
                  <FieldError>{errors.assigneeUserId ?? null}</FieldError>
                </div>
              )}
              <div className="flex min-w-0 flex-col gap-1.5">
                <RequiredLabel htmlFor="add-task-due" required>{t("add.due")}</RequiredLabel>
                <DatePicker
                  id="add-task-due"
                  value={fields.dueDate}
                  clearable={false}
                  placeholder={t("add.duePlaceholder")}
                  invalid={Boolean(errors.dueDate)}
                  onChange={(value) => set("dueDate", value, "dueDate")}
                />
                <FieldError>{errors.dueDate ?? null}</FieldError>
              </div>
            </div>

            <FormError message={error} />

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="ghost" onClick={requestClose} disabled={busy}>{t("add.cancel")}</Button>
              <Button type="submit" loading={busy}>{t("add.submit")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={confirming}
        onCancelAction={() => setConfirming(false)}
        onConfirmAction={() => {
          setConfirming(false);
          onClose();
        }}
      />
    </>
  );
};
