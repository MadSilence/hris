"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useCanAccess } from "@/components/auth/useAccess";
import { useDateFormatter } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import {
  useCompanySettings,
  useUpdateCompanySettings,
} from "@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings";
import { useInvalidateAttendance } from "@/components/modules/attendance/hooks";

/** The day of the month every pay period starts on — Salary's periods and Attendance's window both follow it. */
export const PayPeriodStartDay: React.FC = () => {
  const t = useTranslations("salary");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const settings = useCompanySettings();
  const update = useUpdateCompanySettings();
  const invalidateAttendance = useInvalidateAttendance();
  const canEdit = useCanAccess("SETTINGS.GENERAL", "EDIT");
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (settings.error) return <ErrorState error={settings.error} compact onRetry={() => void settings.refetch()} />;

  const stored = settings.data?.payPeriodStartDay ?? 1;
  const from = settings.data?.payPeriodStartDayFrom ?? null;
  const value = draft ?? String(stored);

  const save = async () => {
    if (!settings.data || draft === null) return;
    const day = /^\d{1,2}$/.test(value.trim()) ? Number(value.trim()) : NaN;
    if (!(day >= 1 && day <= 28)) {
      setError(t("settings.payPeriodStartInvalid"));
      return;
    }
    if (day === stored) {
      setDraft(null);
      return;
    }
    setError(null);
    try {
      await update.mutateAsync({
        timezone: settings.data.timezone,
        workingDays: settings.data.workingDays,
        weekStartDay: settings.data.weekStartDay,
        payPeriodStartDay: day,
        version: settings.data.version,
      });
      setDraft(null);
      void invalidateAttendance();
      showSuccess(t("settings.saved"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : messageForError(caught));
    }
  };

  return (
    <section className="space-y-3">
      {settings.isLoading ? (
        <Skeleton className="h-16 w-60" />
      ) : (
        <form
          noValidate
          className="flex items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="w-60 space-y-1">
            <Label htmlFor="pay-period-start">{t("settings.payPeriodStart")}</Label>
            <Input
              id="pay-period-start"
              inputMode="numeric"
              className="w-20 tabular-nums"
              value={value}
              aria-invalid={error !== null}
              disabled={!canEdit || update.isPending}
              onChange={(event) => {
                setDraft(event.target.value);
                setError(null);
              }}
            />
          </div>
          {canEdit && (
            <Button type="submit" disabled={update.isPending}>
              {tCommon("actions.save")}
            </Button>
          )}
        </form>
      )}
      <p className="text-hint text-tertiary">{t("settings.payPeriodStartHint")}</p>
      {from && (
        <p className="text-body text-primary">
          {t("settings.payPeriodStartFrom", { day: stored, date: formatDate(from, { style: "medium" }) })}
        </p>
      )}
      <FormError message={error} />
    </section>
  );
};
