"use client";

import { FC, FormEvent, useCallback, useEffect, useMemo } from "react";
import { setNestedObjectValues, useFormik } from "formik";
import * as yup from "yup";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { DialogCancel, DialogFooter } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { Switch } from "@/components/desact/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/desact/select";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { FieldError } from "@/components/desact/field-error";

type Template = {
  id: string;
  name: string;
  description?: string;
};

export type AddRoleFormValues = {
  useTemplate: boolean;
  name: string;
  description: string;
  templateId: string;
  templateName: string;
};

export interface AddRoleFormProps {
  isLoading?: boolean;
  templates: Template[];
  /** Every existing role name, so a collision is caught here instead of coming back as R00001. */
  existingNames?: string[];
  onCancelAction: () => void;
  onDirtyChangeAction?: (isDirty: boolean) => void;
  onSubmitAction: (values: AddRoleFormValues) => void | Promise<void>;
}

const buildSchema = (existingNames: string[], t: ReturnType<typeof useTranslations<"settings">>) => {
  const taken = new Set(existingNames.map((n) => n.trim().toLowerCase()));

  return yup.object({
  useTemplate: yup.boolean().required(),
  name: yup.string().when("useTemplate", {
    is: false,
    then: (s) =>
      s
        .trim()
        .required(t("roles.form.nameRequired"))
        .min(2, t("roles.form.nameMin"))
        .max(120, t("roles.form.nameMax"))
        .test(
          "unique",
          t("roles.form.nameTaken"),
          (value) => !value || !taken.has(value.trim().toLowerCase()),
        ),
    otherwise: (s) => s.strip(),
  }),
  description: yup.string().max(500, t("roles.form.descriptionMax")),
  templateId: yup.string().when("useTemplate", {
    is: true,
    then: (s) => s.required(t("roles.form.templateRequired")),
    otherwise: (s) => s.strip(),
  }),
  templateName: yup.string().when("useTemplate", {
    is: true,
    then: (s) => s.trim().max(120, t("roles.form.nameMax")),
    otherwise: (s) => s.strip(),
  }),
  });
};

function sanitize(values: AddRoleFormValues): AddRoleFormValues {
  if (!values.useTemplate) {
    return {
      useTemplate: false,
      name: values.name.trim(),
      description: values.description.trim(),
      templateId: "",
      templateName: "",
    };
  }

  return {
    useTemplate: true,
    name: "",
    description: values.description.trim(),
    templateId: values.templateId,
    templateName: values.templateName.trim(),
  };
}

export const AddRoleForm: FC<AddRoleFormProps> = ({
  isLoading = false,
  templates,
  existingNames = [],
  onCancelAction,
  onDirtyChangeAction,
  onSubmitAction,
}) => {
  const handleFormSubmission = useCallback(
    (values: AddRoleFormValues) => onSubmitAction(sanitize(values)),
    [onSubmitAction],
  );

  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const schema = useMemo(() => buildSchema(existingNames, t), [existingNames, t]);

  const formik = useFormik<AddRoleFormValues>({
    initialValues: {
      useTemplate: false,
      name: "",
      description: "",
      templateId: templates[0]?.id ?? "",
      templateName: "",
    },
    enableReinitialize: true,
    validationSchema: schema,
    validateOnBlur: false,
    validateOnChange: false,
    onSubmit: handleFormSubmission,
  });

  useEffect(() => {
    onDirtyChangeAction?.(formik.dirty);
  }, [formik.dirty, onDirtyChangeAction]);

  useEffect(() => {
    if (!formik.values.useTemplate) {
      void formik.setFieldValue("templateName", "");
      formik.setFieldError("templateId", undefined);
      formik.setFieldError("templateName", undefined);
      return;
    }

    void formik.setFieldValue("name", "");
    formik.setFieldError("name", undefined);

    if (!formik.values.templateId && templates[0]?.id) {
      void formik.setFieldValue("templateId", templates[0].id);
    }
    // Reacts to the template toggle only. `formik` is a new object every render, and `templates`
    // is refetched — depending on either would reset the user's typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.useTemplate]);

  const selectedTemplate = templates.find(
    (template) => template.id === formik.values.templateId,
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading) return;

    const errors = await formik.validateForm();

    await formik.setTouched(setNestedObjectValues(errors, true), true);

    if (Object.keys(errors).length > 0) return;

    await formik.submitForm();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 rounded-control bg-subtle px-4 py-3">
          <div className="min-w-0">
            <div className="text-body font-medium">{t("roles.form.useTemplate")}</div>
            <div className="text-hint text-tertiary">
              {t("roles.form.useTemplateHint")}
            </div>
          </div>

          <Switch
            checked={formik.values.useTemplate}
            onCheckedChange={(value) =>
              formik.setFieldValue("useTemplate", Boolean(value))
            }
            disabled={isLoading || templates.length === 0}
          />
        </div>

        {!formik.values.useTemplate && (
          <div className="space-y-2">
            <RequiredLabel htmlFor="role-name" required>{t("roles.form.roleName")}</RequiredLabel>
            <Input
              id="role-name"
              value={formik.values.name}
              onChange={(e) =>
                formik.setFieldValue("name", e.currentTarget.value)
              }
              required
              disabled={isLoading}
              aria-invalid={!!formik.errors.name}
            />
            {formik.errors.name && (
              <FieldError>{formik.errors.name}</FieldError>
            )}
          </div>
        )}

        {!formik.values.useTemplate && (
          <div className="space-y-2">
            <Label htmlFor="role-description">{tCommon("fields.description")}</Label>
            <Textarea
              id="role-description"
              value={formik.values.description}
              onChange={(e) =>
                formik.setFieldValue("description", e.currentTarget.value)
              }
              rows={3}
              disabled={isLoading}
              aria-invalid={!!formik.errors.description}
            />
            {formik.errors.description && (
              <FieldError>{formik.errors.description}</FieldError>
            )}
          </div>
        )}

        {formik.values.useTemplate && (
          <div className="space-y-4">
            <div className="space-y-2">
              <RequiredLabel required>{t("roles.form.template")}</RequiredLabel>

              <Select
                value={formik.values.templateId}
                onValueChange={(value) =>
                  formik.setFieldValue("templateId", value)
                }
                disabled={isLoading || templates.length === 0}
              >
                <SelectTrigger aria-invalid={!!formik.errors.templateId}>
                  <SelectValue placeholder={t("roles.form.selectTemplate")}/>
                </SelectTrigger>

                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {formik.errors.templateId && (
                <FieldError>{formik.errors.templateId}</FieldError>
              )}

              {selectedTemplate?.description && (
                <p className="text-hint text-tertiary">{selectedTemplate.description}</p>
              )}
            </div>

            <p className="text-body text-tertiary">
              {t("roles.form.templateNote")}
            </p>
          </div>
        )}
      </div>

      <DialogFooter className="mt-8">
        <DialogCancel
          type="button"
          variant="secondary"
          disabled={isLoading}
          onClick={onCancelAction}
        >
          {tCommon("actions.cancel")}
        </DialogCancel>

        <Button type="submit" disabled={isLoading}>
          {formik.values.useTemplate ? tCommon("actions.preview") : tCommon("actions.create")}
        </Button>
      </DialogFooter>
    </form>
  );
};
