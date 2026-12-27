"use client";

import { PasswordRuleTicks } from "@/components/modules/auth/password/PasswordRuleTicks";
import React, { FormEvent, useEffect, useRef, useState } from "react";
import { setNestedObjectValues, useFormik } from "formik";
import * as yup from "yup";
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
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { clearPermissionsStorage } from "@/components/auth/permissionsStorage";
import { type AuthTranslator, newPasswordSchema } from "@/components/modules/auth/password/passwordRules";
import { changePasswordAction } from "@/components/modules/auth/actions/changePasswordAction";
import { useLogoutAction } from "@/components/modules/auth/hooks/useLogoutAction";
import { FieldError } from "@/components/desact/field-error";
import { changedFields } from "@/lib/changedFields";

export type ChangePasswordValues = { currentPassword: string; password: string };

const EMPTY: ChangePasswordValues = { currentPassword: "", password: "" };

/** The refusal for a wrong current password; the backend binds it to `currentPassword`. */
const CURRENT_PASSWORD_WRONG = "AUTH00004";

/** The new password follows the one rule (12 characters, no composition, no confirm); the current one only has to be there. */
export const buildChangePasswordSchema = (t: AuthTranslator) => yup.object({
  currentPassword: yup.string().required(t("changePassword.validation.currentRequired")).nonNullable(),
  password: newPasswordSchema(t),
});

/** Wrapped so tests can observe the redirect: jsdom's location is read-only. */
export const passwordChangeNavigation = {
  toLogin() {
    window.location.assign("/login?passwordChanged=1");
  },
};

type Props = {
  open: boolean;
  onCloseAction: () => void;
  /** Given only while another way in remains; offers *Remove password* in the footer. */
  onRemovePasswordAction?: () => void;
};

/**
 * The signed-in person changes their own password. Success signs them out: the backend ends every session, this one
 * included, so the cookies are cleared and a full navigation lands them on the sign-in screen with a line saying why.
 */
export function ChangePasswordModal({ open, onCloseAction, onRemovePasswordAction }: Props) {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const changePasswordSchema = React.useMemo(() => buildChangePasswordSchema(t), [t]);
  const [error, setError] = useState<string | null>(null);
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  const logout = useLogoutAction();

  const formik = useFormik<ChangePasswordValues>({
    initialValues: EMPTY,
    validationSchema: changePasswordSchema,
    validateOnBlur: false,
    validateOnChange: false,
    onSubmit: async (values, helpers) => {
      setError(null);
      const res = await changePasswordAction({
        currentPassword: values.currentPassword,
        newPassword: values.password,
      });

      if (res.status !== ActionStatus.SUCCESS) {
        const onCurrent = res.fieldErrors?.currentPassword
          ?? (res.code === CURRENT_PASSWORD_WRONG ? res.errorMessage : undefined);
        if (onCurrent) helpers.setFieldError("currentPassword", onCurrent);
        else setError(res.errorMessage ?? null);
        return;
      }

      // The session is already dead on the backend; leave for the sign-in screen even if clearing cookies fails.
      try {
        await logout.mutateAsync();
      } catch {
        // nothing useful to add: the next sign-in replaces the cookies anyway
      } finally {
        clearPermissionsStorage();
        passwordChangeNavigation.toLogin();
      }
    },
  });

  useEffect(() => {
    if (open) {
      formik.resetForm({ values: EMPTY });
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const busy = formik.isSubmitting;

  const box = useRef<HTMLDivElement>(null);
  const requestClose = () => {
    if (busy) return;
    if (formik.dirty) {
      setIsDiscardOpen(true);
      return;
    }
    onCloseAction();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const errors = await formik.validateForm();
    await formik.setTouched(setNestedObjectValues(errors, true), true);
    if (Object.keys(errors).length > 0) return;
    await formik.submitForm();
  };

  const field = (
    name: keyof ChangePasswordValues,
    id: string,
    label: string,
    autoComplete: string,
  ) => (
    <div className="space-y-1.5">
      <RequiredLabel htmlFor={id} required>{label}</RequiredLabel>
      <Input
        id={id}
        name={name}
        type="password"
        autoComplete={autoComplete}
        value={formik.values[name]}
        onChange={(e) => formik.setFieldValue(name, e.currentTarget.value)}
        disabled={busy}
        aria-invalid={Boolean(formik.errors[name])}
      />
      {formik.errors[name] && (
        <FieldError>{formik.errors[name]}</FieldError>
      )}
    </div>
  );

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => { if (!v) requestClose(); }}>
        <DialogContent ref={box} className="sm:max-w-md">
          <form method="post" onSubmit={handleSubmit} noValidate>
            <DialogHeader>
              <DialogTitle>{t("changePassword.title")}</DialogTitle>
              <DialogDescription>
                {t("changePassword.description")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {field("currentPassword", "change-password-current", t("changePassword.currentPassword"), "current-password")}
              {field("password", "change-password-new", t("changePassword.newPassword"), "new-password")}
              <PasswordRuleTicks value={formik.values.password} />

              <FormError message={error} />
            </div>

            <DialogFooter className="sm:items-center">
              {onRemovePasswordAction && (
                <Button type="button" variant="link" onClick={onRemovePasswordAction} disabled={busy}
                        className="text-label sm:mr-auto">
                  {t("changePassword.removePassword")}
                </Button>
              )}
              <DialogCancel onClick={requestClose} disabled={busy}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="submit" disabled={busy}>
                {busy ? t("changePassword.submitting") : t("changePassword.submit")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal
        isOpen={isDiscardOpen}
        onSaveAction={() => submitFormIn(box)}
        changes={changedFields(formik.initialValues, formik.values).length}
        onCancelAction={() => setIsDiscardOpen(false)}
        onConfirmAction={() => {
          setIsDiscardOpen(false);
          onCloseAction();
        }}
      />
    </>
  );
}
