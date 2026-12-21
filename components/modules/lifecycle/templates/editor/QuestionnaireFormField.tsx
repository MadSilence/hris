"use client";

import { useTranslations } from "next-intl";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { Combobox } from "@/components/ui/Combobox";
import { FieldError } from "@/components/desact/field-error";
import { useCanAccess } from "@/components/auth/useAccess";
import { useForm, useForms } from "@/components/modules/forms/hooks";
import {
  FormIconTile,
  FormPreviewCard,
  newFormHref,
  useFormPlace,
  useFormTitle,
  useNewFormPicked,
} from "@/components/modules/forms/shared";

/**
 * A questionnaire task's form: one of the company's, sent as it is when the task opens. Editing and New form work in
 * a new tab, so the template stays as it is here; a form made there is picked in this task once it is saved.
 */
export function QuestionnaireFormField({ idPrefix, formId, disabled, onChange, error }: {
  idPrefix: string;
  formId: string | null;
  disabled?: boolean;
  onChange: (formId: string | null) => void;
  error?: string | null;
}) {
  const t = useTranslations("lifecycle");
  const canEditForms = useCanAccess("FORMS.FORM", "EDIT");
  const formName = useFormTitle();
  const place = useFormPlace();
  const { data: active, isLoading } = useForms();
  const missing = Boolean(formId) && !isLoading && !(active ?? []).some((f) => f.id === formId);
  // The template's own copy and an archived form are offered to nobody, but the template that names one keeps it.
  const { data: own } = useForm(missing ? formId : null);
  const forms = [
    ...(active ?? []).map((f) => ({ id: f.id, name: f.name, look: f.look, archivedAt: f.archivedAt })),
    ...(own ? [{ id: own.id, name: own.name, look: own.look, archivedAt: own.archivedAt }] : []),
  ];
  const token = `${place ?? "process"}:${idPrefix}`;
  useNewFormPicked(token, onChange);

  return (
    <div className="space-y-1.5">
      <RequiredLabel htmlFor={`${idPrefix}-form`} required>{t("kindConfig.form")}</RequiredLabel>
      <Combobox
        id={`${idPrefix}-form`}
        options={forms.map((f) => ({
          value: f.id,
          label: formName(f.name),
          icon: <FormIconTile colour={f.look.colour} icon={f.look.icon} size="sm" />,
        }))}
        value={formId}
        onChange={onChange}
        placeholder={isLoading ? t("kindConfig.loadingForms") : t("kindConfig.searchForms")}
        emptyLabel={t("kindConfig.noFormMatch")}
        clearable={false}
        disabled={disabled}
        invalid={Boolean(error)}
        groupDividers
        footer={canEditForms && !disabled ? {
          label: t("kindConfig.newForm"),
          icon: <Icon icon={PlusSignIcon} size="sm" />,
          accent: true,
          onSelect: () => window.open(newFormHref(token), "_blank", "noopener"),
        } : null}
      />
      <FieldError>{error}</FieldError>
      {own?.archivedAt ? <p className="text-hint text-tertiary">{t("kindConfig.formArchived")}</p> : null}
      {formId && <FormPreviewCard formId={formId} readOnly={disabled} onCopied={onChange} />}
    </div>
  );
}
