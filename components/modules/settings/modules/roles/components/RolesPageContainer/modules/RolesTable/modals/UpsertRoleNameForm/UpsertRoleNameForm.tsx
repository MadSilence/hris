"use client";

import { FC, FormEvent, useCallback, useEffect, useMemo } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { DialogCancel, DialogFooter } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { FieldError } from "@/components/desact/field-error";

export type UpsertRoleNameFormValues = {
  name: string;
  description?: string;
};

export interface UpsertRoleNameFormProps {
  isLoading?: boolean;
  initialName: string;
  /** Only shown when editing: a duplicate inherits the source role's description. */
  initialDescription?: string;
  showDescription?: boolean;
  /** Names already in use, this role's own excluded — a collision is caught here, not by R00001. */
  takenNames?: string[];
  /**
   * Editing an existing role: submitting an untouched form would only earn an R00002. A duplicate
   * starts pre-filled and is meant to be submitted as is, so it does not want this.
   */
  blockUnchanged?: boolean;
  submitText: string;
  onCancelAction: () => void;
  onSubmitAction: (values: UpsertRoleNameFormValues) => void | Promise<void>;
  onDirtyChangeAction?: (isDirty: boolean) => void;
}

const buildSchema = (takenNames: string[], t: ReturnType<typeof useTranslations<"settings">>) => {
  const taken = new Set(takenNames.map((n) => n.trim().toLowerCase()));

  return yup.object({
    name: yup
      .string()
      .trim()
      .required(t("roles.form.nameRequiredShort"))
      .min(2, t("roles.form.nameMin"))
      .max(100, t("roles.form.nameTooLong"))
      .test(
        "unique",
        t("roles.form.nameTaken"),
        (value) => !value || !taken.has(value.trim().toLowerCase()),
      ),
  });
};

export const UpsertRoleNameForm: FC<UpsertRoleNameFormProps> = ({
  isLoading = false,
  initialName,
  initialDescription = "",
  showDescription = false,
  takenNames = [],
  blockUnchanged = false,
  submitText,
  onCancelAction,
  onSubmitAction,
  onDirtyChangeAction,
}) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const schema = useMemo(() => buildSchema(takenNames, t), [takenNames, t]);
  const handleSubmitAction = useCallback(
    (values: UpsertRoleNameFormValues) => {
      return onSubmitAction({
        name: values.name.trim(),
        description: showDescription ? (values.description ?? "").trim() : undefined,
      });
    },
    [onSubmitAction, showDescription],
  );

  const formik = useFormik<UpsertRoleNameFormValues>({
    initialValues: {
      name: initialName,
      description: initialDescription,
    },
    enableReinitialize: true,
    validateOnBlur: false,
    validateOnChange: false,
    validationSchema: schema,
    onSubmit: handleSubmitAction,
  });

  // An unchanged submit closes the form instead of sending it: the backend would only answer R00002.
  const isUnchanged =
    blockUnchanged
    && formik.values.name.trim() === initialName.trim()
    && (formik.values.description ?? "").trim() === initialDescription.trim();

  const dirty =
    formik.values.name.trim() !== initialName.trim()
    || (formik.values.description ?? "").trim() !== initialDescription.trim();
  useEffect(() => {
    onDirtyChangeAction?.(dirty);
  }, [dirty, onDirtyChangeAction]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading) return;
    if (isUnchanged) {
      onCancelAction();
      return;
    }

    await formik.submitForm();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-2">
        <RequiredLabel htmlFor="role-name" required>{t("roles.form.roleName")}</RequiredLabel>

        <Input
          id="role-name"
          value={formik.values.name}
          disabled={isLoading}
          aria-invalid={!!formik.errors.name}
          onChange={(e) =>
            formik.setFieldValue("name", e.currentTarget.value)
          }
        />

        {formik.errors.name && (
          <FieldError>{formik.errors.name}</FieldError>
        )}
      </div>

      {showDescription && (
        <div className="mt-4 space-y-2">
          <Label htmlFor="role-description">{tCommon("fields.description")}</Label>

          <Textarea
            id="role-description"
            rows={3}
            value={formik.values.description ?? ""}
            disabled={isLoading}
            onChange={(e) => formik.setFieldValue("description", e.currentTarget.value)}
          />
        </div>
      )}

      <DialogFooter className="mt-8">
        <DialogCancel
          type="button"
          variant="secondary"
          disabled={isLoading}
          onClick={onCancelAction}
 >
          {tCommon("actions.cancel")}
        </DialogCancel>

        <Button
          type="submit"
          disabled={isLoading}
 >
          {submitText}
        </Button>
      </DialogFooter>
    </form>
  );
};
