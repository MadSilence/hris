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
import { useCreateDepartment } from "@/components/modules/settings/modules/departments/hooks/useCreateDepartment/useCreateDepartment";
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
  parentOptions: DepartmentTreeNode[];
  defaultParentId?: string | null;
};

const buildValidationSchema = (tShared: SharedTranslator) => Yup.object({
  name: Yup.string().trim().required(tShared("nameRequired")),
  code: Yup.string().trim().nullable(),
  description: Yup.string().trim().nullable(),
  parentId: Yup.string().nullable(),
});

export function CreateDepartmentModal({ open, onClose, parentOptions, defaultParentId }: Props) {
  const t = useTranslations("structure.departments");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const validationSchema = useMemo(() => buildValidationSchema(tShared), [tShared]);
  const createDepartment = useCreateDepartment();
  const [lead, setLeadUser] = useState<PickedUser | null>(null);

  const formik = useFormik({
    initialValues: { name: "", code: "", description: "", parentId: defaultParentId ?? "" },
    validationSchema,
    onSubmit: async (values) => {
      await createDepartment.mutateAsync({
        name: values.name.trim(),
        code: values.code?.trim() || null,
        description: values.description?.trim() || null,
        parentId: values.parentId || null,
        leadId: lead?.id ?? null,
      });
      onClose();
    },
  });

  useEffect(() => {
    if (open) {
      formik.resetForm();
      setLeadUser(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      formik.handleSubmit();
    }
  };

  const activeOptions = parentOptions.filter((d) => d.status === "ACTIVE");
  const busy = createDepartment.isPending;

  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const dirty = formik.dirty || lead !== null;
  const requestClose = () => {
    if (createDepartment.isPending) return;
    if (dirty) setConfirmDiscardOpen(true);
    else onClose();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => { if (!v) requestClose(); }}>
        <DialogContent aria-describedby={undefined} onKeyDown={handleKeyDown} className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("create.title")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <RequiredLabel htmlFor="dept-name" required>{tCommon("fields.name")}</RequiredLabel>
              <Input
                id="dept-name"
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
              <Label htmlFor="dept-code">{tShared("code")}<OptionalMark /></Label>
              <Input
                id="dept-code"
                name="code"
                value={formik.values.code}
                onChange={formik.handleChange}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dept-description">{tCommon("fields.description")}<OptionalMark /></Label>
              <Input
                id="dept-description"
                name="description"
                value={formik.values.description}
                onChange={formik.handleChange}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dept-parent">{t("labels.parent")}</Label>
              <SearchableSelect
                id="dept-parent"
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

            {createDepartment.isError && (
              <FormError message={(createDepartment.error as Error)?.message ?? tShared("errorOccurred")} />
            )}
          </div>

          <DialogFooter>
            <DialogCancel onClick={requestClose} disabled={busy}>
              {tCommon("actions.cancel")}
            </DialogCancel>
            <Button type="button" onClick={() => formik.handleSubmit()} disabled={busy}>
              {busy ? tShared("adding") : tCommon("actions.add")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal
        onSaveAction={() => formik.handleSubmit()}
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
