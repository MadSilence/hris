"use client";

import { FC, FormEvent, useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import { setNestedObjectValues, useFormik } from "formik";
import * as yup from "yup";
import { FileTextIcon, Xls01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { DialogCancel, DialogFooter } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";

export type ExportDataFormat = "csv" | "xlsx";

export type ExportDataFormValues = {
  format: ExportDataFormat;
};

export interface ExportDataFormProps {
  isLoading?: boolean;
  includedText: string;
  /**
   * How many rows are about to leave, when the caller can count them: a filtered and an unfiltered list
   * look identical from inside this dialog. Zero is stated, not hidden: it warns that the filter is wrong.
   * Optional: not every export is a list.
   */
  rowCount?: number;
  /**
   * What is being counted, for the label: "Export 128 offices". Each kind has its own whole message, since
   * the counted noun declines with the verb; without one the count is of rows. Ignored without `rowCount`.
   */
  rowKind?: ExportRowKind;
  onCancelAction: () => void;
  onSubmitAction: (values: ExportDataFormValues) => void | Promise<void>;
}

/** The things an export button can count. A new kind is a new `shared.exportData.button.*` message. */
export type ExportRowKind = "people" | "offices" | "legalEntities" | "calendars";

const buildSchema = (t: ReturnType<typeof useTranslations<"settings">>) => yup.object({
  format: yup
    .mixed<ExportDataFormat>()
    .oneOf(["csv", "xlsx"])
    .required(t("shared.exportFormat.required")),
});

export const ExportDataForm: FC<ExportDataFormProps> = ({
  isLoading = false,
  includedText,
  rowCount,
  rowKind,
  onCancelAction,
  onSubmitAction,
}) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const schema = useMemo(() => buildSchema(t), [t]);

  const handleFormSubmission = useCallback(
    (values: ExportDataFormValues) => onSubmitAction(values),
    [onSubmitAction],
  );

  const formik = useFormik<ExportDataFormValues>({
    initialValues: {
      format: "xlsx",
    },
    validationSchema: schema,
    validateOnBlur: false,
    validateOnChange: false,
    onSubmit: handleFormSubmission,
  });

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
      <div className="space-y-4">
        <div className="text-body font-medium">{t("shared.exportFormat.format")}</div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => formik.setFieldValue("format", "csv")}
            disabled={isLoading}
            className={[
              "rounded-card border p-4 text-left transition",
              formik.values.format === "csv"
                ? "border-accent-ring bg-accent-subtle"
                : "border-divider hover:bg-subtle",
            ].join(" ")}
 >
            <div className="flex items-center gap-2">
              <Icon icon={FileTextIcon} size="sm" className="text-secondary" />
              <div className="font-medium">CSV</div>
              <Badge variant="neutral" className="ml-auto">
                {t("shared.exportFormat.csvBadge")}
              </Badge>
            </div>

            <div className="mt-2 text-hint text-tertiary">
              {t("shared.exportFormat.csvHint")}
            </div>
          </button>

          <button
            type="button"
            onClick={() => formik.setFieldValue("format", "xlsx")}
            disabled={isLoading}
            className={[
              "rounded-card border p-4 text-left transition",
              formik.values.format === "xlsx"
                ? "border-accent-ring bg-accent-subtle"
                : "border-divider hover:bg-subtle",
            ].join(" ")}
 >
            <div className="flex items-center gap-2">
              <Icon icon={Xls01Icon} size="sm" className="text-secondary" />
              <div className="font-medium">XLSX</div>
              <Badge variant="neutral" className="ml-auto">
                {t("shared.exportFormat.xlsxBadge")}
              </Badge>
            </div>

            <div className="mt-2 text-hint text-tertiary">
              {t("shared.exportFormat.xlsxHint")}
            </div>
          </button>
        </div>

        {formik.errors.format && (
          <FieldError>{String(formik.errors.format)}</FieldError>
        )}

        <div className="rounded-tag bg-subtle px-4 py-3 text-hint text-tertiary">
          {includedText}
        </div>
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

        <Button
          type="submit"
          disabled={isLoading}
 >
          {rowCount === undefined
            ? tCommon("actions.export")
            : t(`shared.exportData.button.${rowKind ?? "rows"}`, { count: rowCount })}
        </Button>
      </DialogFooter>
    </form>
  );
};
