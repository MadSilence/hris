"use client";

import { firstWordOf } from "@/models/user/personName";
import * as React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useTranslations } from "next-intl";
import { Dialog, DialogCancel, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { Label } from "@/components/desact/label";
import { Input } from "@/components/desact/input";
import { UserPickerField, type PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { assigneeKindText } from "@/components/modules/lifecycle/i18n";
import { firstNameOf } from "@/components/modules/tasks/components/TaskPieces";
import type { ProcessDeleteImpact, ProcessType, Ref } from "@/models/lifecycle";
import { givenName } from "@/models/user/personName";
import { inSentence } from "@/lib/inSentence";

const pickedOf = (ref: Ref | null): PickedUser | null => {
  if (!ref) return null;
  const name = ref.name ?? "";
  const first = firstWordOf(name);
  return { id: ref.id, firstName: first, lastName: name.slice(first.length).trim(), avatarUrl: ref.avatarUrl ?? null };
};

/**
 * Change onboarding manager, or the mentor: one person field, and what happens to the open tasks. The mentor may
 * be taken away (no mentor): their open tasks go to the onboarding manager.
 */
export function ChangePersonDialog({
  open,
  role,
  type,
  current,
  onClose,
  onSave,
}: {
  open: boolean;
  role: "ONBOARDING_MANAGER" | "MENTOR";
  type: ProcessType;
  current: Ref | null;
  onClose: () => void;
  /** Resolves to an error message to keep the window open, or null when done. */
  onSave: (person: PickedUser | null) => Promise<string | null>;
}) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const mentor = role === "MENTOR";
  const [error, setError] = React.useState<string | null>(null);
  const formik = useFormik<{ person: PickedUser | null }>({
    initialValues: { person: pickedOf(current) },
    enableReinitialize: true,
    validateOnChange: false,
    validationSchema: Yup.object({
      person: mentor ? Yup.mixed().nullable() : Yup.object().nullable().required(t("process.changePerson.pickSomebody")),
    }),
    onSubmit: async ({ person }) => {
      setError(null);
      if (person?.id === current?.id) return onClose();
      const problem = await onSave(person);
      if (problem) setError(problem);
    },
  });

  React.useEffect(() => {
    if (open) {
      formik.resetForm({ values: { person: pickedOf(current) } });
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, current?.id]);

  const picked = formik.values.person;
  const roleWord = inSentence(assigneeKindText(t, role, type));
  const from = current ? firstNameOf(current) : null;
  const hint =
    picked && from && picked.id !== current?.id
      ? t("process.changePerson.hint", { from, to: givenName(picked), role: roleWord })
      : mentor && !picked && current
        ? t("process.changePerson.noMentorHint", { from: firstNameOf(current) })
        : null;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !formik.isSubmitting && onClose()}>
      <DialogContent frame="simple" aria-describedby={undefined}>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void formik.submitForm();
          }}
          className="flex flex-col gap-5"
        >
          <DialogTitle className="pr-8">
            {mentor ? t("process.menu.changeMentor") : t("process.menu.changeManager", { type })}
          </DialogTitle>
          <div className="flex flex-col gap-1.5">
            {mentor ? (
              <RequiredLabel htmlFor="process-person" required={false}>{assigneeKindText(t, role, type)}</RequiredLabel>
            ) : (
              <RequiredLabel htmlFor="process-person" required>{assigneeKindText(t, role, type)}</RequiredLabel>
            )}
            <UserPickerField
              id="process-person"
              value={picked}
              allowClear={mentor}
              placeholder={mentor ? t("startWindow.pickMentor") : undefined}
              onChange={(person) => {
                void formik.setFieldValue("person", person, false);
                formik.setFieldError("person", undefined);
              }}
            />
            {formik.errors.person ? (
              <FieldError>{String(formik.errors.person)}</FieldError>
            ) : (
              hint && <p className="text-hint text-tertiary">{hint}</p>
            )}
          </div>
          <FormError message={error} />
          <div className="flex justify-end gap-2 pt-1">
            <DialogCancel variant="ghost" onClick={onClose} disabled={formik.isSubmitting}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" loading={formik.isSubmitting}>{tCommon("actions.save")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Finish: what is still open is canceled. */
export function FinishProcessDialog({ open, openCount, onClose, onConfirm }: {
  open: boolean;
  openCount: number;
  onClose: () => void;
  onConfirm: () => Promise<string | null>;
}) {
  const t = useTranslations("lifecycle");
  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("process.finish.title")}
      description={openCount > 0 ? t("process.finish.body", { count: openCount }) : t("process.finish.bodyNothingOpen")}
      confirmLabel={t("process.finish.confirm")}
      onCancelAction={onClose}
      onRunAction={onConfirm}
    />
  );
}

/** Cancel: it ends without being finished; what was done stays done. */
export function CancelProcessDialog({ open, onClose, onConfirm }: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<string | null>;
}) {
  const t = useTranslations("lifecycle");
  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("process.cancel.title")}
      description={t("process.cancel.body")}
      confirmLabel={t("process.menu.cancel")}
      cancelLabel={t("process.cancel.keep")}
      destructive
      onCancelAction={onClose}
      onRunAction={onConfirm}
    />
  );
}

/** Delete: the button says what happens — what goes and what stays. */
export function DeleteProcessDialog({ open, impact, impactFailed, name, onClose, onConfirm }: {
  open: boolean;
  impact: ProcessDeleteImpact | undefined;
  impactFailed: boolean;
  name: string;
  onClose: () => void;
  onConfirm: () => Promise<string | null>;
}) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("process.delete.title")}
      description={impact ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-label font-medium text-secondary">{t("process.delete.willGo")}</p>
            <p className="text-primary">{t("process.delete.tasks", { count: impact.tasksDeleted })}</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-label font-medium text-secondary">{t("process.delete.willStay")}</p>
            {impact.documentsKept > 0 && (
              <p className="text-primary">{t("process.delete.documents", { count: impact.documentsKept, name })}</p>
            )}
            {impact.answersKept > 0 && (
              <p className="text-primary">{t("process.delete.answers", { count: impact.answersKept, name })}</p>
            )}
            <p className="text-primary">{t("process.delete.history")}</p>
          </div>
        </div>
      ) : impactFailed ? (
        <p>{t("processDetail.impactFailed")}</p>
      ) : (
        <p>{t("processDetail.impactLoading")}</p>
      )}
      confirmLabel={tCommon("actions.delete")}
      destructive
      confirmDisabled={!impact && !impactFailed}
      onCancelAction={onClose}
      onRunAction={onConfirm}
    />
  );
}

/** Copy link warns first: whoever has the link acts as the person. */
export function CopyLinkDialog({ open, name, onClose, onConfirm }: {
  open: boolean;
  name: string;
  onClose: () => void;
  onConfirm: () => Promise<string | null>;
}) {
  const t = useTranslations("lifecycle");
  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("process.copyLink.title", { name })}
      description={t("process.copyLink.body", { name })}
      confirmLabel={t("process.link.copy")}
      onCancelAction={onClose}
      onRunAction={onConfirm}
    />
  );
}

/** The fresh link, shown when the browser refused to copy it: the old one is already revoked, so it must not be lost. */
export function ManualLinkDialog({ url, name, onClose }: { url: string | null; name: string; onClose: () => void }) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  return (
    <Dialog open={url !== null} onOpenChange={(next) => !next && onClose()}>
      <DialogContent frame="simple" aria-describedby={undefined}>
        <div className="flex flex-col gap-5">
          <DialogTitle className="pr-8">{t("process.copyLink.manualTitle", { name })}</DialogTitle>
          <p className="text-body text-tertiary">{t("process.copyLink.manualBody", { name })}</p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="manual-link">{t("process.copyLink.manualLabel")}</Label>
            <Input id="manual-link" readOnly value={url ?? ""} autoFocus onFocus={(e) => e.currentTarget.select()} />
          </div>
          <div className="flex justify-end pt-1">
            <Button type="button" onClick={onClose}>{tCommon("actions.done")}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
