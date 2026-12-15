"use client";

import { useContext } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Add01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { Combobox } from "@/components/ui/Combobox";
import { FieldError } from "@/components/desact/field-error";
import { useCanAccess } from "@/components/auth/useAccess";
import { useArchivedForms, useForms } from "@/components/modules/forms/hooks";
import { FormIconTile } from "@/components/modules/forms/shared";
import { NewFormContext } from "./newFormReturn";

/**
 * A questionnaire task's form: one of the company's, sent as it is when the task opens. Edit form and New form open
 * the forms editor, whose Back returns here — from a template, with the new form picked.
 */
export function QuestionnaireFormField({ idPrefix, formId, disabled, onChange, error }: {
  idPrefix: string;
  formId: string | null;
  disabled?: boolean;
  onChange: (formId: string | null) => void;
  error?: string | null;
}) {
  const t = useTranslations("lifecycle");
  const pathname = usePathname();
  const canEditForms = useCanAccess("FORMS.FORM", "EDIT");
  const { data: active, isLoading } = useForms();
  const missing = Boolean(formId) && !isLoading && !(active ?? []).some((f) => f.id === formId);
  const { data: archived } = useArchivedForms(missing);
  const back = `?back=${encodeURIComponent(pathname)}`;
  // An archived form is offered to nobody, but a template that already names one keeps it, and still sends it.
  const kept = missing ? (archived ?? []).find((f) => f.id === formId) : undefined;
  const forms = kept ? [...(active ?? []), kept] : active;
  const chosen = (forms ?? []).find((f) => f.id === formId) ?? null;
  const openNewForm = useContext(NewFormContext);
  const linkClass = "inline-flex items-center gap-1 font-medium text-accent no-underline hover:underline";

  return (
    <div className="space-y-1.5">
      <RequiredLabel htmlFor={`${idPrefix}-form`} required>{t("kindConfig.form")}</RequiredLabel>
      <Combobox
        id={`${idPrefix}-form`}
        options={(forms ?? []).map((f) => ({
          value: f.id,
          label: f.name,
          icon: <FormIconTile colour={f.look.colour} icon={f.look.icon} size="sm" />,
          hint: f.archivedAt ? t("kindConfig.formArchived") : t("kindConfig.formQuestions", { count: f.questionCount }),
        }))}
        value={formId}
        onChange={onChange}
        placeholder={isLoading ? t("kindConfig.loadingForms") : t("kindConfig.pickForm")}
        emptyLabel={t("kindConfig.noFormMatch")}
        clearable={false}
        disabled={disabled}
        invalid={Boolean(error)}
      />
      <FieldError>{error}</FieldError>
      <p className="text-hint text-tertiary">{t("kindConfig.formHint")}</p>
      {canEditForms && !disabled && (
        <div className="flex items-center gap-4 pt-0.5 text-label">
          {chosen && (
            <Link href={`/forms/${chosen.id}${back}`} className={linkClass}>
              <Icon icon={PencilEdit02Icon} size="sm" />
              {t("kindConfig.editForm")}
            </Link>
          )}
          {openNewForm ? (
            <button type="button" className={linkClass} onClick={openNewForm}>
              <Icon icon={Add01Icon} size="sm" />
              {t("kindConfig.newForm")}
            </button>
          ) : (
            <Link href={`/forms/new${back}`} className={linkClass}>
              <Icon icon={Add01Icon} size="sm" />
              {t("kindConfig.newForm")}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
