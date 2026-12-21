"use client";

import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { useUpdateDepartment } from "@/components/modules/settings/modules/departments/hooks/useUpdateDepartment/useUpdateDepartment";
import {
  UserPickerField,
  type PickedUser,
} from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import type { DepartmentTreeNode } from "@/models/departments";
import { RequiredLabel, OptionalMark } from "@/components/ui/RequiredLabel";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { FormError } from "@/components/feedback/FormError";
import { FieldError } from "@/components/desact/field-error";

const ROOT_VALUE = "none";

type SharedTranslator = ReturnType<typeof useTranslations<"structure.shared">>;

type Props = {
  open: boolean;
  onClose: () => void;
  department: DepartmentTreeNode;
  parentOptions: DepartmentTreeNode[];
};

const buildValidationSchema = (tShared: SharedTranslator) => Yup.object({
  name: Yup.string().trim().required(tShared("nameRequired")),
  code: Yup.string().trim().nullable(),
  description: Yup.string().trim().nullable(),
  parentId: Yup.string().nullable(),
});

export function EditDepartmentModal({ open, onClose, department, parentOptions }: Props) {
  const t = useTranslations("structure.departments");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const validationSchema = useMemo(() => buildValidationSchema(tShared), [tShared]);
  const updateDepartment = useUpdateDepartment();

  const [lead, setLeadUser] = useState<PickedUser | null>(
    department.lead
      ? {
          id: department.lead.id,
          firstName: department.lead.firstName,
          lastName: department.lead.lastName,
          preferredName: department.lead.preferredName,
          avatarUrl: department.lead.avatarUrl,
        }
      : null,
  );

  const formik = useFormik({
    initialValues: {
      name: department.name,
      code: department.code ?? "",
      description: department.description ?? "",
      parentId: department.parentId ?? "",
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      await updateDepartment.mutateAsync({
        id: department.id,
        name: values.name.trim(),
        code: values.code?.trim() || null,
        description: values.description?.trim() || null,
        parentId: values.parentId || null,
        leadId: lead?.id ?? null,
        // `department` is the node captured when the dialog opened, so this is the version the
        // form was filled from; a save over a newer row comes back as E00409 and the dialog stays.
        version: department.version,
      });
      onClose();
    },
  });

  useEffect(() => {
    if (!open) formik.resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      formik.handleSubmit();
    }
  };

  const activeOptions = parentOptions.filter((d) => d.status === "ACTIVE" && d.id !== department.id);
  const busy = updateDepartment.isPending;

  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const dirty = formik.dirty || (lead?.id ?? null) !== (department.lead?.id ?? null);
  const requestClose = () => {
    if (updateDepartment.isPending) return;
    if (dirty) setConfirmDiscardOpen(true);
    else onClose();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => { if (!v) requestClose(); }}>
        <DialogContent aria-describedby={undefined} onKeyDown={handleKeyDown} className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("edit.title", { name: department.name })}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <RequiredLabel htmlFor="edit-dept-name" required>{tCommon("fields.name")}</RequiredLabel>
              <Input
                id="edit-dept-name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.name && formik.errors.name && (
                <FieldError>{formik.errors.name}</FieldError>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-dept-code">{tShared("code")}<OptionalMark /></Label>
              <Input
                id="edit-dept-code"
                name="code"
                value={formik.values.code}
                onChange={formik.handleChange}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-dept-description">{tCommon("fields.description")}<OptionalMark /></Label>
              <Input
                id="edit-dept-description"
                name="description"
                value={formik.values.description}
                onChange={formik.handleChange}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-dept-parent">{t("labels.parent")}</Label>
              <SearchableSelect
                id="edit-dept-parent"
                options={[{ value: ROOT_VALUE, label: tCommon("values.none") }, ...activeOptions.map((n) => ({ value: n.id, label: n.name }))]}
                value={formik.values.parentId || ROOT_VALUE}
                onChange={(v) => formik.setFieldValue("parentId", !v || v === ROOT_VALUE ? "" : v)}
                clearable={false}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t("labels.lead")}<OptionalMark /></Label>
              <UserPickerField value={lead} onChange={setLeadUser} placeholder={tShared("searchPerson")} />
            </div>

            {updateDepartment.isError && (
              <FormError message={(updateDepartment.error as Error)?.message ?? tShared("errorOccurred")} />
            )}
          </div>

          <DialogFooter>
            <DialogCancel onClick={requestClose} disabled={busy}>
              {tCommon("actions.cancel")}
            </DialogCancel>
            <Button type="button" onClick={() => formik.handleSubmit()} disabled={busy} loading={busy} loadingLabel={tCommon("actions.saving")}>
              {tCommon("actions.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal
        onSaveAction={() => formik.handleSubmit()}
        changedName={department.name}
        isOpen={confirmDiscardOpen}
        onCancelAction={() => setConfirmDiscardOpen(false)}
        onConfirmAction={() => {
          setConfirmDiscardOpen(false);
          onClose();
        }}
      />
    </>
  );
}
