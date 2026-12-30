"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Combobox } from "@/components/ui/Combobox";
import { useForm, useForms, useFormsById } from "@/components/modules/forms/hooks";
import {
  FormIconTile,
  FormPreviewCard,
  newFormHref,
  useFormPlace,
  useFormTitle,
  useNewFormPicked,
} from "@/components/modules/forms/shared";
import { PeoplePicker } from "@/components/ui/PeoplePicker";
import { DaysInput, Field, FieldStack } from "../parts/parts";
import { errorFor } from "../parts/problems";
import type { StepPartProps } from "./stepPartProps";

/**
 * Send a form: which of the company's forms, who gets it, and the days to answer. Editing and New form work in a
 * new tab, so the flow stays as it is here; a form made there is picked in this step once it is saved.
 */
export const FormStepFields: React.FC<StepPartProps> = ({ step, catalog, problems, onStep, event }) => {
  const t = useTranslations("automationsSettings");
  const ids = { form: React.useId(), who: React.useId() };
  const formName = useFormTitle();
  const place = useFormPlace();
  const { data: active, isLoading } = useForms();
  const formId = step.formId ?? null;
  const missing = Boolean(formId) && !isLoading && !(active ?? []).some((f) => f.id === formId);
  // The step's own copy, or a form archived since it was picked: offered to nobody else, kept here.
  const { data: own } = useForm(missing ? formId : null);
  const forms = [
    ...(active ?? []).map((f) => ({ id: f.id, name: f.name, look: f.look, archivedAt: f.archivedAt })),
    ...(own ? [{ id: own.id, name: own.name, look: own.look, archivedAt: own.archivedAt }] : []),
  ];
  const token = `${place ?? "flow"}:${step.id}`;
  useNewFormPicked(token, (picked) => onStep({ formId: picked }));
  const formError = errorFor(t, problems, "formId");

  return (
    <FieldStack>
      <Field label={t("sendForm.form")} htmlFor={ids.form} required error={formError}>
        <Combobox
          id={ids.form}
          options={forms.map((f) => ({
            value: f.id,
            label: formName(f.name),
            icon: <FormIconTile colour={f.look.colour} icon={f.look.icon} size="sm" />,
            hint: f.archivedAt ? t("sendForm.archived") : undefined,
          }))}
          value={formId}
          onChange={(id) => onStep({ formId: id })}
          placeholder={isLoading ? t("sendForm.loading") : t("sendForm.search")}
          emptyLabel={t("sendForm.noMatch")}
          clearable={false}
          invalid={Boolean(formError)}
          groupDividers
          footer={{
            label: t("sendForm.newForm"),
            icon: <Icon icon={PlusSignIcon} size="sm" />,
            accent: true,
            onSelect: () => window.open(newFormHref(token), "_blank", "noopener"),
          }}
        />
        {formId && <FormPreviewCard formId={formId} readOnly={!place} onCopied={(copyId) => onStep({ formId: copyId })} />}
      </Field>
      <Field label={t("sendForm.who")} labelId={ids.who} required error={errorFor(t, problems, "assignee", step.type)}>
        <PeoplePicker
          mode="single"
          aria-labelledby={ids.who}
          value={step.assignee ? [step.assignee] : []}
          onChange={(v) => onStep({ assignee: v[0] ?? null })}
          catalog={catalog}
          event={event}
          invalid={Boolean(errorFor(t, problems, "assignee"))}
        />
      </Field>
      <Field label={t("sendForm.time")} required error={errorFor(t, problems, "dueDays")}>
        <DaysInput
          value={step.dueDays}
          onChange={(dueDays) => onStep({ dueDays })}
          invalid={Boolean(errorFor(t, problems, "dueDays"))}
          aria-label={t("sendForm.time")}
        />
      </Field>
    </FieldStack>
  );
};

/**
 * The named forms by name, for the lines that speak of them. Read one by one: a flow's own copy and an archived form
 * are on no list.
 */
export const useFormName = (formIds: string[]): ((formId: string | null | undefined) => string) => {
  const read = useFormsById(formIds, formIds.length > 0);
  const title = useFormTitle();
  return (formId) => {
    const form = formId ? read.find((q) => q.data?.id === formId)?.data : undefined;
    return form ? title(form.name) : "";
  };
};
