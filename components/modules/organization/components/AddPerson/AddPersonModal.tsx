"use client";

import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { DatePicker } from "@/components/ui/DatePicker";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { createUserAction } from "@/components/modules/organization/components/AddPerson/actions/createUserAction";
import { FieldError } from "@/components/desact/field-error";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useReferenceOptions } from "@/components/hooks/useReferenceOptions/useReferenceOptions";
import { changedFields } from "@/lib/changedFields";

type Props = {
  open: boolean;
  onCloseAction: () => void;
};

type Values = { firstName: string; lastName: string; email: string; hireDate: string; departmentId: string | null };

type OrganizationT = ReturnType<typeof useTranslations<"organization">>;

const buildSchema = (t: OrganizationT) =>
  Yup.object({
    firstName: Yup.string().trim().required(t("addPerson.validation.firstName")),
    lastName: Yup.string().trim().required(t("addPerson.validation.lastName")),
    email: Yup.string().trim().email(t("addPerson.validation.email")),
    hireDate: Yup.string(),
    departmentId: Yup.string().nullable(),
  });

/**
 * Adds a person as a **draft** — not in the directory, no invitation sent — so it opens the new profile (where *Invite*
 * lives) rather than a list the person is missing from.
 */
export function AddPersonModal({ open, onCloseAction }: Props) {
  const router = useRouter();
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const validationSchema = React.useMemo(() => buildSchema(t), [t]);
  const [error, setError] = useState<string | null>(null);
  const departments = useReferenceOptions("departments", open);

  const formik = useFormik<Values>({
    initialValues: { firstName: "", lastName: "", email: "", hireDate: "", departmentId: null },
    validationSchema,
    onSubmit: async (values, helpers) => {
      setError(null);
      const res = await createUserAction({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim() || null,
        hireDate: values.hireDate || null,
        departmentId: values.departmentId,
      });
      if (res.status !== ActionStatus.SUCCESS || !res.data) {
        if (res.fieldErrors?.email) helpers.setFieldError("email", res.fieldErrors.email);
        else if (res.fieldErrors?.departmentId) helpers.setFieldError("departmentId", res.fieldErrors.departmentId);
        else setError(res.errorMessage ?? null);
        return;
      }
      onCloseAction();
      router.push(`/organization/people/${res.data.id}/personal`);
    },
  });

  useEffect(() => {
    if (open) {
      formik.resetForm();
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const busy = formik.isSubmitting;
  const [confirmClose, setConfirmClose] = useState(false);

  // What was typed is not thrown away on Escape or a click outside: a dirty form asks first.
  const requestClose = () => {
    if (busy) return;
    if (formik.dirty) setConfirmClose(true);
    else onCloseAction();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      formik.handleSubmit();
    }
  };

  return (
    <>
    <Dialog open={open} onOpenChange={(v) => { if (!v) requestClose(); }}>
      <DialogContent onKeyDown={handleKeyDown} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("addPerson.title")}</DialogTitle>
          <DialogDescription>
            {t("addPerson.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <RequiredLabel htmlFor="person-first-name" required>{t("addPerson.firstName")}</RequiredLabel>
              <Input
                id="person-first-name"
                name="firstName"
                maxLength={255}
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                disabled={busy}
                aria-invalid={Boolean(formik.touched.firstName && formik.errors.firstName)}
              />
              {formik.touched.firstName && formik.errors.firstName && (
                <FieldError>{formik.errors.firstName}</FieldError>
              )}
            </div>
            <div className="space-y-1.5">
              <RequiredLabel htmlFor="person-last-name" required>{t("addPerson.lastName")}</RequiredLabel>
              <Input
                id="person-last-name"
                name="lastName"
                maxLength={255}
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                disabled={busy}
                aria-invalid={Boolean(formik.touched.lastName && formik.errors.lastName)}
              />
              {formik.touched.lastName && formik.errors.lastName && (
                <FieldError>{formik.errors.lastName}</FieldError>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="person-email">{tCommon("fields.email")}</Label>
            <Input
              id="person-email"
              name="email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={busy}
              aria-invalid={Boolean(formik.touched.email && formik.errors.email)}
            />
            {formik.touched.email && formik.errors.email && (
              <FieldError>{formik.errors.email}</FieldError>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="person-hire-date">{t("addPerson.hireDate")}</Label>
            <DatePicker
              id="person-hire-date"
              value={formik.values.hireDate}
              onChange={(v) => formik.setFieldValue("hireDate", v)}
              disabled={busy}
              ariaLabel={t("addPerson.hireDate")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="person-department">{t("addPerson.department")}</Label>
            <SearchableSelect
              id="person-department"
              options={departments.options.map((o) => ({ value: o.id, label: o.label }))}
              value={formik.values.departmentId}
              onChange={(v) => formik.setFieldValue("departmentId", v)}
              placeholder={departments.isLoading ? tCommon("states.loading") : tCommon("values.notSet")}
              disabled={busy || departments.isLoading}
            />
            {formik.errors.departmentId && <FieldError>{formik.errors.departmentId}</FieldError>}
          </div>

          <FormError message={error} />
        </div>

        <DialogFooter>
          <DialogCancel onClick={requestClose} disabled={busy}>
            {tCommon("actions.cancel")}
          </DialogCancel>
          <Button type="button" onClick={() => formik.handleSubmit()} disabled={busy}>
            {busy ? t("addPerson.adding") : tCommon("actions.add")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <ConfirmCancelModal
      onSaveAction={() => formik.handleSubmit()}
      isOpen={confirmClose}
      changes={changedFields(formik.initialValues, formik.values).length}
      onCancelAction={() => setConfirmClose(false)}
      onConfirmAction={() => {
        setConfirmClose(false);
        onCloseAction();
      }}
    />
    </>
  );
}
