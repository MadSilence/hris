"use client";

import { firstWordOf } from "@/models/user/personName";
import * as React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useTranslations } from "next-intl";
import { showSuccess } from "@/lib/errors/errorToast";
import { Dialog, DialogCancel, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Textarea } from "@/components/desact/textarea";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { DatePicker } from "@/components/ui/DatePicker";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { ActionStatus } from "@/components/models/ActionStatus";
import { addProcessTaskAction, createTaskAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import type { Process } from "@/models/lifecycle";
import { changedFields } from "@/lib/changedFields";

/** A person the window starts from: the profile's person, or the reader. */
export type AddTaskPerson = { id: string; name: string; firstName?: string | null; avatarUrl?: string | null };

type Fields = { title: string; description: string; subject: PickedUser | null; assignee: PickedUser | null; dueDate: string };
type FieldKey = "title" | "subjectUserId" | "assigneeUserId" | "dueDate";
export type AddTaskErrors = Partial<Record<FieldKey, string>>;

/** What the form refuses before it is sent; the button is never disabled. */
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
  // The field shows first + last ("Emma Brown (you)"); split at the first space so a face without a photo keeps both initials.
  const shown = label ?? person.name;
  const first = firstWordOf(shown);
  return { id: person.id, firstName: first, lastName: shown.slice(first.length).trim(), avatarUrl: person.avatarUrl ?? null };
};

/**
 * Add a task: Title · Description · Who does it · Due — the same window on a profile, the Tasks page and a process.
 * On a profile the profile's person does it by default; on the page it also asks About, the reader doing it by
 * default; `own` (one's own profile without the right, or an employee's page) is Title, Description and Due about
 * oneself. On a `process` the task joins it, its manager doing it by default, and the person hears at once.
 * `onAdded` gets the new task's id, or the process's.
 */
export const AddTaskDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onAdded: (id: string) => void;
  viewer: AddTaskPerson;
  /** The profile's person; absent on the page, where the window asks About. */
  subject?: AddTaskPerson | null;
  own?: boolean;
  /** Adds to this running process instead of a task on its own. */
  process?: Pick<Process, "id" | "target" | "manager"> | null;
}> = ({ open, onClose, onAdded, viewer, subject, own = false, process = null }) => {
  const t = useTranslations("tasks");
  const onPage = !subject && !own && !process;
  const you = picked(viewer, t("add.you", { name: viewer.name }));
  const initial = React.useMemo(
    (): Fields => {
      const manager = process?.manager ? picked({ id: process.manager.id, name: process.manager.name ?? "", avatarUrl: process.manager.avatarUrl }) : null;
      return {
        title: "",
        description: "",
        subject: own ? picked(viewer) : subject ? picked(subject) : null,
        assignee: process ? manager : own ? null : subject ? (subject.id === viewer.id ? you : picked(subject)) : you,
        dueDate: "",
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [own, subject, viewer, process],
  );
  const schema = React.useMemo(
    () =>
      Yup.object({
        title: Yup.string().trim().required(t("add.titleRequired")),
        dueDate: Yup.string().required(t("add.dueRequired")),
        subject: onPage ? Yup.object().nullable().required(t("add.aboutRequired")) : Yup.mixed().nullable(),
        assignee: process ? Yup.object().nullable().required(t("add.whoRequired")) : Yup.mixed().nullable(),
      }),
    [t, onPage, process],
  );
  const leaveFormRef = React.useRef<HTMLDivElement>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [serverErrors, setServerErrors] = React.useState<AddTaskErrors>({});
  const [confirming, setConfirming] = React.useState(false);

  const formik = useFormik<Fields>({
    initialValues: initial,
    enableReinitialize: true,
    validationSchema: schema,
    validateOnChange: false,
    validateOnBlur: false,
    onSubmit: async (values) => {
      setError(null);
      setServerErrors({});
      const description = values.description.trim() || null;
      if (process) {
        const assignee = values.assignee;
        if (!assignee) return;
        const isTarget = assignee.id === process.target.id;
        const res = await addProcessTaskAction({
          id: process.id,
          body: {
            kind: "TODO",
            title: values.title.trim(),
            description,
            dueDate: values.dueDate,
            assigneeKind: isTarget ? "TARGET" : "SPECIFIC_USER",
            assigneeUserId: isTarget ? null : assignee.id,
            config: null,
          },
        });
        if (res.status !== ActionStatus.SUCCESS || !res.data) {
          setError(res.errorMessage ?? null);
          return;
        }
        showSuccess(t("toast.added"));
        onAdded(res.data.id);
        onClose();
        return;
      }
      if (!values.subject) return;
      const res = await createTaskAction({
        title: values.title.trim(),
        description,
        subjectUserId: values.subject.id,
        // Null means the writer does it.
        assigneeUserId: own || !values.assignee || values.assignee.id === viewer.id ? null : values.assignee.id,
        dueDate: values.dueDate,
      });
      if (res.status !== ActionStatus.SUCCESS || !res.data) {
        const fieldErrors = (res.fieldErrors ?? {}) as AddTaskErrors;
        if (Object.keys(fieldErrors).length > 0) setServerErrors(fieldErrors);
        else setError(res.errorMessage ?? null);
        return;
      }
      showSuccess(t("toast.added"));
      onAdded(res.data.id);
      onClose();
    },
  });

  React.useEffect(() => {
    if (!open) return;
    formik.resetForm({ values: initial });
    setError(null);
    setServerErrors({});
    setConfirming(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);

  const errorOf = (key: FieldKey): string | undefined => {
    const formKey = key === "subjectUserId" ? "subject" : key === "assigneeUserId" ? "assignee" : key;
    const local = formik.errors[formKey as keyof Fields];
    return (typeof local === "string" ? local : undefined) ?? serverErrors[key];
  };

  const set = <K extends keyof Fields>(key: K, value: Fields[K], serverKey?: FieldKey) => {
    void formik.setFieldValue(key, value, false);
    formik.setFieldError(key, undefined);
    if (serverKey) setServerErrors((now) => ({ ...now, [serverKey]: undefined }));
  };

  const requestClose = () => {
    if (formik.isSubmitting) return;
    if (formik.dirty) setConfirming(true);
    else onClose();
  };

  const title = own || onPage || !subject ? t("add.title") : t("add.titleFor", { name: subject.firstName || firstWordOf(subject.name) });

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && requestClose()}>
        <DialogContent ref={leaveFormRef} frame="simple" aria-describedby={undefined}>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void formik.submitForm();
            }}
            className="flex flex-col gap-5"
          >
            <DialogTitle className="pr-8">{title}</DialogTitle>

            <div className="flex flex-col gap-1.5">
              <RequiredLabel htmlFor="add-task-title" required>{t("add.task")}</RequiredLabel>
              <Input
                id="add-task-title"
                autoFocus
                value={formik.values.title}
                placeholder={t("add.taskPlaceholder")}
                aria-invalid={errorOf("title") ? true : undefined}
                onChange={(e) => set("title", e.target.value, "title")}
              />
              <FieldError>{errorOf("title") ?? null}</FieldError>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="add-task-description">{t("add.description")}</Label>
              <Textarea
                id="add-task-description"
                className="h-20 min-h-20 resize-none"
                value={formik.values.description}
                placeholder={t("add.descriptionPlaceholder")}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>

            {onPage && (
              <div className="flex flex-col gap-1.5">
                <RequiredLabel htmlFor="add-task-about" required>{t("add.about")}</RequiredLabel>
                <UserPickerField
                  id="add-task-about"
                  value={formik.values.subject}
                  allowClear={false}
                  placeholder={t("add.aboutPlaceholder")}
                  onChange={(person) => set("subject", person, "subjectUserId")}
                />
                {errorOf("subjectUserId") ? (
                  <FieldError>{errorOf("subjectUserId")}</FieldError>
                ) : (
                  <p className="text-hint text-tertiary">{t("add.aboutHint")}</p>
                )}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <div className={own ? "flex flex-col gap-1.5" : "grid grid-cols-2 gap-3"}>
                {!own && (
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <RequiredLabel htmlFor="add-task-who" required>{t("add.who")}</RequiredLabel>
                    <UserPickerField
                      id="add-task-who"
                      value={formik.values.assignee}
                      allowClear={false}
                      placeholder={t("add.aboutPlaceholder")}
                      onChange={(person) => set("assignee", person && person.id === viewer.id && !process ? you : person, "assigneeUserId")}
                    />
                    <FieldError>{errorOf("assigneeUserId") ?? null}</FieldError>
                  </div>
                )}
                <div className="flex min-w-0 flex-col gap-1.5">
                  <RequiredLabel htmlFor="add-task-due" required>{t("add.due")}</RequiredLabel>
                  <DatePicker
                    id="add-task-due"
                    value={formik.values.dueDate}
                    clearable={false}
                    placeholder={t("add.duePlaceholder")}
                    invalid={Boolean(errorOf("dueDate"))}
                    onChange={(value) => set("dueDate", value, "dueDate")}
                  />
                  <FieldError>{errorOf("dueDate") ?? null}</FieldError>
                </div>
              </div>
              {process && <p className="text-hint text-tertiary">{t("add.processHint")}</p>}
            </div>

            <FormError message={error} />

            <div className="flex justify-end gap-2 pt-1">
              <DialogCancel variant="ghost" onClick={requestClose} disabled={formik.isSubmitting}>{t("add.cancel")}</DialogCancel>
              <Button type="submit" loading={formik.isSubmitting}>{t("add.submit")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        onSaveAction={() => submitFormIn(leaveFormRef)}
        isOpen={confirming}
        changes={changedFields(formik.initialValues, formik.values).length}
        onCancelAction={() => setConfirming(false)}
        onConfirmAction={() => {
          setConfirming(false);
          onClose();
        }}
      />
    </>
  );
};
