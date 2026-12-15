"use client";

import { FC, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useFormik } from "formik";
import * as yup from "yup";
import { useQuery } from "@tanstack/react-query";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Label } from "@/components/desact/label";
import { FormError } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { SearchableSelect, type SearchableOption } from "@/components/ui/SearchableSelect";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { type PickedUser, UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { useReferenceOptions } from "@/components/hooks/useReferenceOptions";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { ReferenceValueSource } from "@/models/user/fields";
import type { User } from "@/models/user/User";
import type { RehirePayload } from "@/models/user/Employment";
import { EMPLOYMENT_TYPES } from "@/models/user/employmentType";
import { groupJobTitles, titleKey, variantFor, type JobVariant } from "./rehireJobs";

type FormValues = {
  startDate: string;
  probationEnd: string;
  employmentType: string | null;
  legalEntityId: string | null;
  jobId: string | null;
  departmentId: string | null;
  teamId: string | null;
  officeId: string | null;
  manager: PickedUser | null;
};

/** What the last employment held, so the window opens as it ended. A start date is never carried over. */
export const initialRehireValues = (user: User): FormValues => ({
  startDate: "",
  probationEnd: "",
  employmentType: user.employmentType ?? null,
  legalEntityId: user.legalEntity?.id ?? null,
  jobId: user.jobId ?? null,
  departmentId: user.department?.id ?? null,
  // The window places one team; a person in several comes back to the first, the rest are set on the profile.
  teamId: user.teams?.[0]?.id ?? null,
  officeId: user.office?.id ?? null,
  manager: user.manager ? { id: user.manager.id, firstName: user.manager.name, avatarUrl: user.manager.avatarUrl } : null,
});

export const toRehirePayload = (values: FormValues): RehirePayload => ({
  startDate: values.startDate,
  probationEnd: values.probationEnd || null,
  employmentType: values.employmentType,
  legalEntityId: values.legalEntityId,
  jobId: values.jobId,
  departmentId: values.departmentId,
  teamId: values.teamId,
  officeId: values.officeId,
  managerId: values.manager?.id ?? null,
});

export interface RehireModalProps {
  isOpen: boolean;
  user: User;
  firstName: string;
  onCloseAction: () => void;
  /** Answers with the error to show, or null once the person is re-hired. */
  onSubmitAction: (payload: RehirePayload) => Promise<{ message: string | null; fieldErrors?: Record<string, string> }>;
}

export const RehireModal: FC<RehireModalProps> = ({ isOpen, user, firstName, onCloseAction, onSubmitAction }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const { internalApiClient } = useAppDataContext();
  const formRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const schema = useMemo(
    () => yup.object({ startDate: yup.string().required(t("profile.rehire.startDateRequired")) }),
    [t],
  );

  const formik = useFormik<FormValues>({
    initialValues: initialRehireValues(user),
    enableReinitialize: true,
    validationSchema: schema,
    validateOnChange: false,
    validateOnBlur: false,
    onSubmit: async (values) => {
      setServerError(null);
      const result = await onSubmitAction(toRehirePayload(values));
      if (result.fieldErrors?.startDate) {
        formik.setFieldError("startDate", result.fieldErrors.startDate);
        return;
      }
      if (result.message) {
        setServerError(result.message);
        return;
      }
      formik.resetForm();
      onCloseAction();
    },
  });

  const jobs = useQuery<JobVariant[]>({
    queryKey: ["REHIRE_JOBS"],
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
    queryFn: () => internalApiClient.get<JobVariant[]>("/jobs"),
  });
  const titles = useMemo(() => groupJobTitles(jobs.data ?? [], user.jobId ?? null), [jobs.data, user.jobId]);
  const chosenJob = (jobs.data ?? []).find((job) => job.id === formik.values.jobId) ?? null;
  const chosenTitle = chosenJob ? titles.find((title) => title.key === titleKey(chosenJob)) ?? null : null;

  const close = () => {
    if (formik.isSubmitting) return;
    if (formik.dirty) {
      setConfirmCancel(true);
      return;
    }
    setServerError(null);
    formik.resetForm();
    onCloseAction();
  };

  const set = (field: keyof FormValues) => (value: unknown) => void formik.setFieldValue(field, value);
  const busy = formik.isSubmitting;

  const notSetFooter = (onSelect: () => void) => ({ label: tCommon("values.notSet"), onSelect });

  const select = (
    id: string,
    label: string,
    options: SearchableOption[],
    value: string | null,
    onChange: (value: string | null) => void,
    loading = false,
    // Level's "Not set" exists only where the title has an unlevelled job.
    allowNotSet = true,
  ) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <SearchableSelect
        id={id}
        options={options}
        value={value}
        onChange={(v) => onChange(v)}
        placeholder={loading ? tCommon("states.loading") : tCommon("values.notSet")}
        disabled={busy || loading}
        clearable={false}
        footer={allowNotSet ? notSetFooter(() => onChange(null)) : null}
      />
    </div>
  );

  const jobOptions: SearchableOption[] = titles.map((title) => ({
    value: title.key,
    label: title.name,
    group: title.familyName ?? undefined,
  }));
  const levelOptions: SearchableOption[] = (chosenTitle?.variants ?? [])
    .filter((variant) => variant.level)
    .map((variant) => ({ value: variant.id, label: variant.level!.name }));
  const unlevelled = chosenTitle?.variants.find((variant) => variant.level === null) ?? null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) close(); }}>
        <DialogContent ref={formRef} className="gap-7 p-8 sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle>{t("profile.rehire.title", { name: firstName })}</DialogTitle>
            <DialogDescription>{t("profile.rehire.description")}</DialogDescription>
          </DialogHeader>

          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void formik.submitForm();
            }}
            className="space-y-6"
          >
            <FormError message={serverError}/>

            <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="rehire-start-date">
                  {t("profile.rehire.startDate")}
                  <RequiredMark/>
                </Label>
                <DatePicker
                  id="rehire-start-date"
                  value={formik.values.startDate}
                  onChange={set("startDate")}
                  placeholder={t("profile.rehire.pickDate")}
                  clearable={false}
                  disabled={busy}
                  invalid={Boolean(formik.errors.startDate)}
                />
                {formik.errors.startDate ? <FieldError>{formik.errors.startDate}</FieldError> : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="rehire-probation-end">{t("profile.rehire.probationEnd")}</Label>
                <DatePicker
                  id="rehire-probation-end"
                  value={formik.values.probationEnd}
                  onChange={set("probationEnd")}
                  placeholder={t("profile.rehire.pickDate")}
                  min={formik.values.startDate || undefined}
                  disabled={busy}
                />
              </div>

              {select(
                "rehire-employment-type",
                t("profile.rehire.employmentType"),
                EMPLOYMENT_TYPES.map((type) => ({ value: type.id, label: tCommon(type.labelKey) })),
                formik.values.employmentType,
                set("employmentType"),
              )}
              <ReferenceField
                id="rehire-legal-entity"
                label={t("profile.rehire.legalEntity")}
                source="legalEntities"
                held={user.legalEntity}
                value={formik.values.legalEntityId}
                onChange={set("legalEntityId")}
                render={select}
              />

              {select(
                "rehire-job",
                t("profile.rehire.job"),
                jobOptions,
                chosenTitle?.key ?? null,
                (key) => {
                  const title = titles.find((candidate) => candidate.key === key);
                  void formik.setFieldValue("jobId", title ? variantFor(title, chosenJob?.level?.id ?? null).id : null);
                },
                jobs.isLoading,
              )}
              {select(
                "rehire-level",
                t("profile.rehire.level"),
                levelOptions,
                chosenJob?.level ? chosenJob.id : null,
                (jobId) => void formik.setFieldValue("jobId", jobId ?? unlevelled?.id ?? formik.values.jobId),
                jobs.isLoading,
                Boolean(unlevelled),
              )}

              <ReferenceField
                id="rehire-department"
                label={t("profile.rehire.department")}
                source="departments"
                held={user.department}
                value={formik.values.departmentId}
                onChange={set("departmentId")}
                render={select}
              />
              <ReferenceField
                id="rehire-team"
                label={t("profile.rehire.team")}
                source="teams"
                held={user.teams?.[0]}
                value={formik.values.teamId}
                onChange={set("teamId")}
                render={select}
              />

              <ReferenceField
                id="rehire-office"
                label={t("profile.rehire.office")}
                source="offices"
                held={user.office}
                value={formik.values.officeId}
                onChange={set("officeId")}
                render={select}
              />
              <div className="space-y-2">
                <Label htmlFor="rehire-manager">{t("profile.rehire.manager")}</Label>
                <UserPickerField
                  id="rehire-manager"
                  value={formik.values.manager}
                  onChange={set("manager")}
                  placeholder={tCommon("values.notSet")}
                  allowClear
                  disabled={busy}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={close} disabled={busy}>
                {tCommon("actions.cancel")}
              </Button>
              <Button type="submit" loading={busy}>
                {t("profile.rehire.submit")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal
        onSaveAction={() => submitFormIn(formRef)}
        isOpen={confirmCancel}
        onCancelAction={() => setConfirmCancel(false)}
        onConfirmAction={() => {
          setConfirmCancel(false);
          setServerError(null);
          formik.resetForm();
          onCloseAction();
        }}
      />
    </>
  );
};

type SelectRenderer = (
  id: string,
  label: string,
  options: SearchableOption[],
  value: string | null,
  onChange: (value: string | null) => void,
  loading?: boolean,
) => React.ReactNode;

/** A catalogue field. What the person held stays pickable after it was archived — they come back to it. */
const ReferenceField: FC<{
  id: string;
  label: string;
  source: ReferenceValueSource;
  held?: { id: string; name: string } | null;
  value: string | null;
  onChange: (value: string | null) => void;
  render: SelectRenderer;
}> = ({ id, label, source, held, value, onChange, render }) => {
  const { options, isLoading } = useReferenceOptions(source);
  const offered: SearchableOption[] = options.map((option) => ({ value: option.id, label: option.label }));
  if (held && !offered.some((option) => option.value === held.id)) offered.push({ value: held.id, label: held.name });
  return <>{render(id, label, offered, value, onChange, isLoading)}</>;
};
