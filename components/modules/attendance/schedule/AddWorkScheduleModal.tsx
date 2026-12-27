"use client";

import React, { useMemo, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { useFormik } from "formik";
import * as yup from "yup";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { DatePicker } from "@/components/ui/DatePicker";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { FormError } from "@/components/feedback/FormError";
import { formatMinutes, WEEKDAY_FIELDS, type WeekdayHoursKey, type WorkSchedule, type WorkScheduleWriteRequest } from "@/models/attendance";
import { parseDuration } from "@/components/modules/attendance/lib";
import { FieldError } from "@/components/desact/field-error";
import type { CompanyWeek } from "./ChangeScheduleDialog";
import { ClosedPeriodWarning } from "./ClosedPeriodWarning";
import { changedFields } from "@/lib/changedFields";

/** The schedule is stored in hours; a day may be typed as `7:30` or `7.5`. */
const hoursOf = (value: string): number | null => {
  const minutes = parseDuration(value);
  return minutes === null ? null : Math.round((minutes / 60) * 100) / 100;
};

type FormValues = { effectiveFrom: string } & Record<WeekdayHoursKey, string>;

type Props = {
  isOpen: boolean;
  /** The schedule in force today, used as the starting point — a change is usually one day, not seven. */
  current: WorkSchedule | null;
  /** A schedule that has not started, changed in place; null adds a new one. */
  editing?: WorkSchedule | null;
  /** The company's week a first schedule starts from, and where its closed pay periods end; null while it is read. */
  company: CompanyWeek | null;
  onCloseAction: () => void;
  /** Resolves to an error message to keep the dialog open with, or `null` when saved. */
  onSubmitAction: (body: WorkScheduleWriteRequest) => Promise<string | null>;
};

const buildSchema = (t: ReturnType<typeof useTranslations<"attendance">>) => {
  const hoursField = yup
    .string()
    .required(t("schedule.modal.hoursRequired"))
    .test("hours", t("schedule.modal.hoursInvalid"), (value) => {
      const minutes = parseDuration(value ?? "");
      return minutes !== null && minutes >= 0 && minutes <= 24 * 60;
    });
  return yup.object({
    effectiveFrom: yup.string().required(t("schedule.modal.fromRequired")),
    ...Object.fromEntries(WEEKDAY_FIELDS.map((field) => [field.key, hoursField])),
  });
};

const initialValues = (current: WorkSchedule | null, from: string, company: CompanyWeek | null): FormValues => {
  const base = { effectiveFrom: from } as FormValues;
  for (const field of WEEKDAY_FIELDS) {
    const works = company?.workingDays.some((day) => `${day.toLowerCase()}Hours` === field.key);
    const fallback = formatMinutes(works ? company?.dailyNormMinutes ?? 0 : 0);
    base[field.key] = current ? formatMinutes(Number(current[field.key]) * 60) : fallback;
  }
  return base;
};

/**
 * Adds a work schedule from a date, or changes one that has not started. The row in force is never edited: that would
 * silently re-price leave already counted under it — a correction is a new schedule from the right date.
 */
export const AddWorkScheduleModal: React.FC<Props> = ({ isOpen, current, editing = null, company, onCloseAction, onSubmitAction }) => {
  const t = useTranslations("attendance");
  const tCommon = useTranslations("common");
  const schema = useMemo(() => buildSchema(t), [t]);
  const [serverError, setServerError] = useState<string | null>(null);
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const formik = useFormik<FormValues>({
    initialValues: initialValues(editing ?? current, editing?.effectiveFrom ?? "", company),
    enableReinitialize: true,
    validationSchema: schema,
    validateOnChange: false,
    onSubmit: async (values) => {
      setServerError(null);
      const body = { effectiveFrom: values.effectiveFrom } as WorkScheduleWriteRequest;
      for (const field of WEEKDAY_FIELDS) body[field.key] = hoursOf(values[field.key]) ?? 0;
      const error = await onSubmitAction(body);
      if (error) {
        setServerError(error);
        return;
      }
      formik.resetForm();
      onCloseAction();
    },
  });

  const requestClose = () => {
    if (formik.isSubmitting) return;
    if (formik.dirty) {
      setConfirmCancel(true);
      return;
    }
    setServerError(null);
    onCloseAction();
  };

  const weeklyTotal = WEEKDAY_FIELDS.reduce((sum, field) => sum + (parseDuration(formik.values[field.key]) ?? 0), 0);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) requestClose(); }}>
        <DialogContent ref={leaveFormRef} hideClose className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t(editing ? "schedule.modal.changeTitle" : "schedule.add")}</DialogTitle>
            <DialogDescription>{t("schedule.modal.description")}</DialogDescription>
          </DialogHeader>

          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void formik.submitForm();
            }}
            className="space-y-4"
 >
            <FormError message={serverError}/>

            <div className="space-y-2">
              <RequiredLabel htmlFor="work-schedule-from" required>{t("schedule.effectiveFrom")}</RequiredLabel>
              <DatePicker
                id="work-schedule-from"
                value={formik.values.effectiveFrom}
                onChange={(value) => void formik.setFieldValue("effectiveFrom", value)}
                clearable={false}
                invalid={Boolean(formik.errors.effectiveFrom)}
              />
              <ClosedPeriodWarning from={formik.values.effectiveFrom} closedUntil={company?.closedUntil} />
              {formik.errors.effectiveFrom && (
                <FieldError>{formik.errors.effectiveFrom}</FieldError>
              )}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {WEEKDAY_FIELDS.map((field) => (
                <div key={field.key} className="space-y-1">
                  <Label htmlFor={`work-schedule-${field.key}`} className="text-hint">{tCommon(field.labelKey)}</Label>
                  <Input
                    id={`work-schedule-${field.key}`}
                    inputMode="decimal"
                    value={formik.values[field.key]}
                    onChange={(event) => void formik.setFieldValue(field.key, event.target.value)}
                    aria-invalid={Boolean(formik.errors[field.key]) || undefined}
                    className="h-9 px-2 text-center"
                  />
                </div>
              ))}
            </div>
            {WEEKDAY_FIELDS.some((field) => formik.errors[field.key]) && (
              <FieldError>{WEEKDAY_FIELDS.map((field) => formik.errors[field.key]).find(Boolean)}</FieldError>
            )}
            <p className="text-body text-tertiary">
              {t("schedule.modal.perWeek", { hours: formatMinutes(weeklyTotal) })}
            </p>

            <DialogFooter>
              <DialogCancel onClick={requestClose} disabled={formik.isSubmitting}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="submit" disabled={formik.isSubmitting}
 >
                {tCommon(editing ? "actions.save" : "actions.add")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmCancelModal
        onSaveAction={() => submitFormIn(leaveFormRef)}
        isOpen={confirmCancel}
        changes={changedFields(formik.initialValues, formik.values).length}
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
