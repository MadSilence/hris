"use client";

import { PersonName } from "@/components/ui/PersonName";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import { Switch } from "@/components/desact/switch";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useCanAccess } from "@/components/auth/useAccess";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import {
  useCompanySettings,
  useUpdateCompanySettings,
} from "@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings";
import { USER_SETTINGS_QK } from "@/components/modules/firstRun/hooks";
import { useAttendanceNotLogging, useInvalidateAttendance, useSetLogsHours } from "@/components/modules/attendance/hooks";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { displayName } from "@/models/user/personName";
import { useQueryClient } from "@tanstack/react-query";

const errorOf = (caught: unknown): string =>
  messageForError(caught);

/**
 * Attendance for the whole company. Off, nobody's hours are counted and nothing of Attendance shows anywhere; the hours
 * already logged stay and come back with it.
 */
export const CompanyAttendanceSwitch: React.FC = () => {
  const t = useTranslations("attendance");
  const settings = useCompanySettings();
  const update = useUpdateCompanySettings();
  const queryClient = useQueryClient();
  const invalidateAttendance = useInvalidateAttendance();
  const canEdit = useCanAccess("SETTINGS.GENERAL", "EDIT");
  const [error, setError] = useState<string | null>(null);

  if (settings.error) return <ErrorState error={settings.error} compact onRetry={() => void settings.refetch()} />;
  if (settings.isLoading || !settings.data) return <Skeleton className="h-12 w-full" />;
  const data = settings.data;
  const on = data.attendanceEnabled !== false;

  const toggle = async (next: boolean) => {
    setError(null);
    try {
      await update.mutateAsync({
        timezone: data.timezone,
        workingDays: data.workingDays,
        weekStartDay: data.weekStartDay,
        attendanceEnabled: next,
        version: data.version,
      });
      // The sidebar, the widget and the menu item read the reader's settings.
      void queryClient.invalidateQueries({ queryKey: USER_SETTINGS_QK });
      void invalidateAttendance();
      showSuccess(next ? t("switches.company.turnedOn") : t("switches.company.turnedOff"));
    } catch (caught) {
      setError(messageForError(caught));
    }
  };

  return (
    <section className="space-y-2" aria-labelledby="company-attendance-heading">
      <div className="flex items-center justify-between gap-6">
        <div>
          <Label id="company-attendance-heading" htmlFor="company-attendance" className="text-section-title text-primary">
            {t("switches.company.title")}
          </Label>
          <p className="text-body text-tertiary">{t("switches.company.description")}</p>
        </div>
        <Switch
          id="company-attendance"
          checked={on}
          disabled={!canEdit || update.isPending}
          onCheckedChange={(next) => void toggle(next)}
        />
      </div>
      <FormError message={error} />
    </section>
  );
};

/**
 * The people whose hours are not counted — the only place to turn a person's Attendance back on. Add person turns it
 * off, the same as the switch in Change schedule.
 */
export const NotLoggingPeople: React.FC = () => {
  const t = useTranslations("attendance");
  const list = useAttendanceNotLogging();
  const setLogsHours = useSetLogsHours();
  const canAdd = useCanAccess("PEOPLE.PROFILE", "EDIT");
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = async (userId: string, logsHours: boolean, name: string) => {
    setError(null);
    setPending(userId);
    try {
      await setLogsHours.mutateAsync({ userId, logsHours });
      showSuccess(logsHours ? t("switches.people.turnedOn", { name }) : t("switches.people.turnedOff", { name }));
      setAdding(false);
    } catch (caught) {
      setError(errorOf(caught));
    } finally {
      setPending(null);
    }
  };

  const people = list.data ?? [];

  return (
    <section className="space-y-3" aria-labelledby="not-logging-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="not-logging-heading" className="text-section-title">{t("switches.people.title")}</h2>
          <p className="text-body text-tertiary">{t("switches.people.description")}</p>
        </div>
        {canAdd && (
          <Button type="button" variant="secondary" onClick={() => setAdding(true)}>
            <Icon icon={PlusSignIcon} />
            {t("switches.people.add")}
          </Button>
        )}
      </div>

      {list.error ? (
        <ErrorState error={list.error} compact onRetry={() => void list.refetch()} />
      ) : list.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : people.length === 0 ? (
        <EmptyState compact scene="attendance-s" title={t("switches.people.emptyTitle")} description="" />
      ) : (
        <ul className="divide-y divide-divider rounded-panel border border-divider bg-card">
          {people.map((person) => {
            const name = displayName(person);
            return (
              <li key={person.id} className="flex items-center gap-3 px-4 py-3">
                <PersonAvatar name={name} avatarUrl={person.avatarUrl} size={32} />
                <div className="min-w-0 flex-1">
                  <PersonName id={person.id} name={name} className="block truncate text-body font-medium text-primary" />
                  {person.jobTitle && <p className="truncate text-hint text-tertiary">{person.jobTitle}</p>}
                </div>
                {person.canTurnOn && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={pending === person.id}
                    onClick={() => void set(person.id, true, name)}
                  >
                    {t("switches.people.turnOn")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <FormError message={adding ? null : error} />

      <Dialog open={adding} onOpenChange={(open) => { setAdding(open); setError(null); }}>
        <DialogContent aria-describedby={undefined} size="sm">
          <DialogHeader>
            <DialogTitle>{t("switches.people.add")}</DialogTitle>
          </DialogHeader>
          <UserPickerField
            value={null}
            disabled={setLogsHours.isPending}
            placeholder={t("switches.people.search")}
            onChange={(user) => {
              if (user) void set(user.id, false, displayName(user));
            }}
          />
          <FormError message={error} />
        </DialogContent>
      </Dialog>
    </section>
  );
};
