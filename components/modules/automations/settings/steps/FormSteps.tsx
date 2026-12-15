"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { Combobox } from "@/components/ui/Combobox";
import { useForm, useForms, useFormsById } from "@/components/modules/forms/hooks";
import {
  FormIconTile,
  newFormHref,
  useEditFormInNewTab,
  useFormPlace,
  useNewFormPicked,
} from "@/components/modules/forms/shared";
import { PeoplePicker } from "../people/PeoplePicker";
import { DaysInput, Field, FieldStack } from "../parts/parts";
import { errorFor } from "../parts/problems";
import type { StepPartProps } from "./stepPartProps";

/**
 * Send a form: which of the company's forms, who gets it, and the days to answer. Edit form and New form work in a
 * new tab, so the flow stays as it is here; a form made there is picked in this step once it is saved.
 */
export const FormStepFields: React.FC<StepPartProps> = ({ step, catalog, problems, onStep, event }) => {
  const t = useTranslations("automationsSettings");
  const ids = { form: React.useId(), who: React.useId() };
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
  const editForm = useEditFormInNewTab();
  const token = `${place ?? "flow"}:${step.id}`;
  useNewFormPicked(token, (picked) => onStep({ formId: picked }));
  const formError = errorFor(t, problems, "formId");

  return (
    <FieldStack>
      <Field label={t("sendForm.form")} htmlFor={ids.form} required error={formError} hint={place ? t("sendForm.editHint") : undefined}>
        <div className="flex items-center gap-2">
          <Combobox
            id={ids.form}
            className="min-w-0 flex-1"
            options={forms.map((f) => ({
              value: f.id,
              label: f.name,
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
          {formId && place && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={t("sendForm.editForm")}
                  onClick={() => void editForm(formId, (copyId) => onStep({ formId: copyId }))}
                >
                  <Icon icon={PencilEdit02Icon} size="sm" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t("sendForm.editForm")}</TooltipContent>
            </Tooltip>
          )}
        </div>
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
  return (formId) => (formId ? read.find((q) => q.data?.id === formId)?.data?.name ?? "" : "");
};
