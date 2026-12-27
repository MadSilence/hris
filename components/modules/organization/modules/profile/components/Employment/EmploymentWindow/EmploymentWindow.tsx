"use client";

import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { SearchableSelect, type SearchableOption } from "@/components/ui/SearchableSelect";
import { Combobox } from "@/components/ui/Combobox";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { useReferenceOptions, withHeld } from "@/components/hooks/useReferenceOptions";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { fallbackErrorMessage, messageForError } from "@/lib/errors/errorMessages";
import { useDateFormatter } from "@/lib/date";
import type { ReferenceValueSource } from "@/models/user/fields";
import type { User } from "@/models/user/User";
import { EMPLOYMENT_TYPES } from "@/models/user/employmentType";
import { EMPLOYMENT_REASON_GROUPS, type PickableEmploymentReason, type PlannedEmployment } from "@/models/user/Employment";
import {
  addEmploymentAction,
  removePlannedEmploymentAction,
  updatePlannedEmploymentAction,
} from "@/components/modules/organization/modules/profile/actions/employmentActions";
import { rehireAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { useEarlierService, useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { changedFields } from "@/lib/changedFields";
import { EarlierServiceSection } from "./EarlierServiceSection";
import {
  earlierMonthsOf,
  initialEmploymentValues,
  jobOptionsOf,
  toEmploymentPayload,
  toRehirePayload,
  type EmploymentFormValues,
  type EmploymentWindowMode,
  type JobOption,
} from "./employmentForm";

/** Somebody else changed the planned employment while this window was open. */
const VERSION_CONFLICT = "E00409";

const sameValues = (a: EmploymentFormValues, b: EmploymentFormValues) =>
  JSON.stringify({ ...a, manager: a.manager?.id ?? null }) === JSON.stringify({ ...b, manager: b.manager?.id ?? null });

const Field: React.FC<{ id: string; label: string; required?: boolean; error?: string | null; children: React.ReactNode }> = ({
  id,
  label,
  required,
  error,
  children,
}) => (
  <div className="min-w-0">
    <Label htmlFor={id} className="mb-2 block">
      {label}
      {required && <RequiredMark/>}
    </Label>
    {children}
    <FieldError>{error}</FieldError>
  </div>
);

/** A catalogue field. What the person holds stays pickable after it was archived. */
const ReferencePick: React.FC<{
  id: string;
  source: ReferenceValueSource;
  held?: { id: string; name: string } | null;
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}> = ({ id, source, held, value, onChange, disabled }) => {
  const tCommon = useTranslations("common");
  const { options, known, isLoading } = useReferenceOptions(source);
  const offered: SearchableOption[] = withHeld(options, known, [value]).map((o) => ({ value: o.id, label: o.label }));
  if (held && !offered.some((o) => o.value === held.id)) offered.push({ value: held.id, label: held.name });
  return (
    <SearchableSelect
      id={id}
      options={offered}
      value={value}
      onChange={onChange}
      placeholder={isLoading ? tCommon("states.loading") : tCommon("values.notSet")}
      disabled={disabled || isLoading}
    />
  );
};

/**
 * New employment, Planned employment and Re-hire: one window. A start date today or earlier makes the new employment
 * current at once and moves the current one to Earlier; a later one is planned until that day.
 */
export const EmploymentWindow: React.FC<{
  open: boolean;
  mode: EmploymentWindowMode;
  user: User;
  firstName: string;
  planned?: PlannedEmployment | null;
  onCloseAction: () => void;
  /** The person's own record changed and is about to be read again. */
  onSavedAction?: () => void;
}> = ({ open, mode, user, firstName, planned, onCloseAction, onSavedAction }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const { internalApiClient } = useAppDataContext();
  const refreshPerson = useRefreshPerson();

  const plan = mode === "planned" ? planned : null;
  const initial = useMemo(() => initialEmploymentValues(user, plan), [user, plan]);
  /** The plan's version the window opened with: a re-read under it must not vouch for values typed over the old one. */
  const [openedAtVersion, setOpenedAtVersion] = useState(plan?.version ?? null);
  const [values, setValues] = useState(initial);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setValues(initial);
    setOpenedAtVersion(plan?.version ?? null);
    setTried(false);
    setServerError(null);
    setFieldErrors({});
    // Opening is what resets it; a refetch of the person while it is open must not wipe what was typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = <K extends keyof EmploymentFormValues>(key: K) => (value: EmploymentFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const jobs = useQuery<JobOption[]>({
    queryKey: ["EMPLOYMENT_JOBS"],
    enabled: open,
    staleTime: 5 * 60 * 1000,
    queryFn: () => internalApiClient.get<JobOption[]>("/jobs"),
  });
  const jobOptions = useMemo(() => {
    const options = jobOptionsOf(jobs.data ?? [], user.jobId ?? null);
    const own = user.jobId && user.jobName ? { id: user.jobId, name: user.jobName } : null;
    // A held or planned job stays pickable after it was archived.
    for (const job of [own, plan?.job]) {
      if (job && !options.some((o) => o.value === job.id)) options.push({ value: job.id, label: job.name, group: undefined });
    }
    return options;
  }, [jobs.data, user.jobId, user.jobName, plan]);
  const teams = useReferenceOptions("teams", open);
  const teamOptions: SearchableOption[] = teams.options.map((o) => ({ value: o.id, label: o.label }));
  for (const team of [...(user.teams ?? []), ...(plan?.teams ?? [])]) {
    if (!teamOptions.some((o) => o.value === team.id)) teamOptions.push({ value: team.id, label: team.name });
  }

  const { data: earlier } = useEarlierService(user.id, open && mode === "rehire");
  const earlierMonths = earlierMonthsOf(values, earlier?.months ?? 0);
  const earlierError = fieldErrors.earlierServiceMonths
    ?? (!tried
      ? null
      : earlierMonths === null || earlierMonths === 0 && values.earlierService === "PART"
        ? t("profile.employment.earlierService.enterYears")
        : earlierMonths > (earlier?.months ?? 0) ? t("profile.employment.earlierService.tooMany") : null);

  const dirty = !sameValues(values, initial);

  const startError = fieldErrors.startDate ?? (tried && !values.startDate ? t("profile.employment.startDateRequired") : null);

  const submit = async () => {
    setTried(true);
    if (!values.startDate || busy) return;
    const counted = earlierMonths ?? 0;
    if (values.earlierService === "PART" && (counted === 0 || counted > (earlier?.months ?? 0))) return;
    setBusy(true);
    setServerError(null);
    setFieldErrors({});
    try {
      const result = mode === "rehire"
        ? await rehireAction({ userId: user.id, ...toRehirePayload(values, counted) })
        : mode === "planned"
          ? await updatePlannedEmploymentAction({ userId: user.id, ...toEmploymentPayload(values), version: openedAtVersion })
          : await addEmploymentAction({ userId: user.id, ...toEmploymentPayload(values) });
      if (result.status !== ActionStatus.SUCCESS) {
        if (result.fieldErrors && Object.keys(result.fieldErrors).length > 0) setFieldErrors(result.fieldErrors);
        else setServerError(result.errorMessage ?? fallbackErrorMessage());
        // The window keeps what was typed; opened again, it shows what the other person saved.
        if (result.code === VERSION_CONFLICT) void refreshPerson(user.id);
        return;
      }
      // By what the server did, not by the window: a plan moved to today takes effect at once.
      const isPlanned = Boolean(result.data?.planned);
      showSuccess(
        mode === "rehire"
          ? t("profile.employment.toast.rehired", { name: firstName })
          : isPlanned
            ? t("profile.employment.toast.plannedSaved")
            : t("profile.employment.toast.added"),
      );
      onCloseAction();
      // A planned one leaves the person as they are until its day.
      if (!isPlanned) onSavedAction?.();
      await refreshPerson(user.id);
    } catch (error) {
      setServerError(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  // An employment already planned is saved; starting one is an act, and only thrown away.
  const discard = useConfirmDiscard({
    dirty,
    busy,
    onClose: onCloseAction,
    onSave: mode === "planned" ? () => void submit() : undefined,
    changes: changedFields(initial, values).length,
  });

  const remove = async () => {
    if (busy) return;
    setBusy(true);
    setServerError(null);
    try {
      const result = await removePlannedEmploymentAction({ userId: user.id });
      if (result.status !== ActionStatus.SUCCESS) {
        setServerError(result.errorMessage ?? fallbackErrorMessage());
        return;
      }
      showSuccess(t("profile.employment.toast.plannedRemoved"));
      onCloseAction();
      await refreshPerson(user.id);
    } catch (error) {
      setServerError(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "rehire"
    ? t("profile.employment.rehireTitle", { name: firstName })
    : mode === "planned" ? t("profile.employment.plannedTitle") : t("profile.employment.newTitle");
  const line = mode === "rehire"
    ? t("profile.employment.rehireLine")
    : mode === "planned"
      ? t("profile.employment.plannedLine", { date: formatDate(planned?.startDate, { style: "medium" }), name: firstName })
      : t("profile.employment.newLine", { name: firstName });
  const submitLabel = mode === "rehire"
    ? t("profile.employment.rehireSubmit")
    : mode === "planned" ? tCommon("actions.save") : t("profile.employment.addSubmit");

  const f = (key: string) => `employment-${mode}-${key}`;

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && discard.requestClose()}>
        <DialogContent frame="simple" hideClose className="p-10 sm:max-w-[640px]">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="mt-2 mb-7">{line}</DialogDescription>

          <form
            noValidate
            className="record-fields"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <FormError message={serverError} className="mb-5"/>

            <div className="grid grid-cols-2 gap-5">
              <Field id={f("start")} label={t("profile.employment.fields.startDate")} required error={startError}>
                <DatePicker
                  id={f("start")}
                  value={values.startDate}
                  onChange={set("startDate")}
                  placeholder={t("profile.employment.pickDate")}
                  clearable={false}
                  invalid={Boolean(startError)}
                  disabled={busy}
                />
              </Field>
              {mode !== "rehire" && (
                <Field id={f("reason")} label={t("profile.employment.fields.reason")} error={fieldErrors.reason}>
                  <SearchableSelect
                    id={f("reason")}
                    options={EMPLOYMENT_REASON_GROUPS.flatMap((group, index) =>
                      group.map((reason, at) => ({
                        value: reason,
                        label: t(`profile.employment.reasons.${reason}`),
                        dividerBefore: index > 0 && at === 0,
                      })),
                    )}
                    value={values.reason ?? null}
                    onChange={(v) => v && set("reason")(v as PickableEmploymentReason)}
                    placeholder={tCommon("values.notSet")}
                    findLabel={t("profile.employment.findReason")}
                    clearable={false}
                    disabled={busy}
                  />
                </Field>
              )}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-5">
              <Field id={f("job")} label={t("profile.employment.fields.job")} required>
                <SearchableSelect
                  id={f("job")}
                  options={jobOptions}
                  value={values.jobId}
                  onChange={set("jobId")}
                  placeholder={jobs.isLoading ? tCommon("states.loading") : tCommon("values.notSet")}
                  disabled={busy || jobs.isLoading}
                />
              </Field>
              <Field id={f("department")} label={t("profile.employment.fields.department")} required>
                <ReferencePick
                  id={f("department")}
                  source="departments"
                  held={user.department}
                  value={values.departmentId}
                  onChange={set("departmentId")}
                  disabled={busy}
                />
              </Field>
              <Field id={f("team")} label={t("profile.employment.fields.team")} required>
                <Combobox
                  id={f("team")}
                  multiple
                  chips
                  options={teamOptions}
                  value={values.teamIds}
                  onChange={set("teamIds")}
                  placeholder={teams.isLoading ? tCommon("states.loading") : tCommon("values.notSet")}
                  disabled={busy}
                />
              </Field>
              <Field id={f("manager")} label={t("profile.employment.fields.manager")} required>
                <UserPickerField
                  id={f("manager")}
                  value={values.manager}
                  onChange={set("manager")}
                  placeholder={tCommon("values.notSet")}
                  disabled={busy}
                />
              </Field>
              <Field id={f("office")} label={t("profile.employment.fields.office")} required>
                <ReferencePick
                  id={f("office")}
                  source="offices"
                  held={user.office}
                  value={values.officeId}
                  onChange={set("officeId")}
                  disabled={busy}
                />
              </Field>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-5">
              <Field id={f("type")} label={t("profile.employment.fields.employmentType")} required>
                <SearchableSelect
                  id={f("type")}
                  options={EMPLOYMENT_TYPES.map((type) => ({ value: type.id, label: tCommon(type.labelKey) }))}
                  value={values.employmentType}
                  onChange={set("employmentType")}
                  placeholder={tCommon("values.notSet")}
                  disabled={busy}
                />
              </Field>
              <Field id={f("contract")} label={t("profile.employment.fields.contractEnd")}>
                <DatePicker
                  id={f("contract")}
                  value={values.contractEnd}
                  onChange={set("contractEnd")}
                  placeholder={t("profile.employment.pickDate")}
                  min={values.startDate || undefined}
                  disabled={busy}
                />
              </Field>
              <Field id={f("legal")} label={t("profile.employment.fields.legalEntity")}>
                <ReferencePick
                  id={f("legal")}
                  source="legalEntities"
                  held={user.legalEntity}
                  value={values.legalEntityId}
                  onChange={set("legalEntityId")}
                  disabled={busy}
                />
              </Field>
              <Field id={f("probation")} label={t("profile.employment.fields.probationEnd")}>
                <DatePicker
                  id={f("probation")}
                  value={values.probationEnd}
                  onChange={set("probationEnd")}
                  placeholder={t("profile.employment.pickDate")}
                  min={values.startDate || undefined}
                  disabled={busy}
                />
              </Field>
            </div>

            {mode === "rehire" && earlier && earlier.months > 0 && (
              <EarlierServiceSection
                service={earlier}
                firstName={firstName}
                choice={values.earlierService}
                years={values.earlierYears}
                onChoice={set("earlierService")}
                onYears={set("earlierYears")}
                error={earlierError}
                disabled={busy}
              />
            )}

            <div className="mt-9 flex items-center gap-2">
              {mode === "planned" && (
                <Button type="button" variant="destructive" onClick={() => void remove()} disabled={busy}>
                  {t("profile.employment.remove")}
                </Button>
              )}
              <span className="flex-1"/>
              <DialogCancel onClick={discard.requestClose} disabled={busy}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="submit" loading={busy}>{submitLabel}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal {...discard.confirmProps}/>
    </>
  );
};
