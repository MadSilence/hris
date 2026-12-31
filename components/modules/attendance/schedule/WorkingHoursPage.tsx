"use client";

import { useId, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Clock01Icon, Sun03Icon, UserRemove01Icon, UserTime01Icon } from "@hugeicons/core-free-icons";
import { Input } from "@/components/desact/input";
import { Switch } from "@/components/desact/switch";
import { useCanAccess } from "@/components/auth/useAccess";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { USER_SETTINGS_QK } from "@/components/modules/userSettings/hooks";
import {
  attendanceQueryKeys,
  useAttendanceNotLogging,
  useInvalidateAttendance,
  usePersonalSchedules,
  useSetLogsHours,
} from "@/components/modules/attendance/hooks";
import { minutesOfDay, parseDuration } from "@/components/modules/attendance/lib";
import {
  useCompanySettings,
  useUpdateCompanySettings,
} from "@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import {
  SavedElsewhere,
  SettingsField,
  SettingsLoadError,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
} from "@/components/ui/SettingsSheet";
import { TimePicker } from "@/components/ui/TimePicker";
import type { PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { clockOfMinutes, useTimeFormatter } from "@/lib/date";
import { saveRefusal } from "@/lib/errors/savedElsewhere";
import type { CompanySettings } from "@/models/company/CompanySettings";
import { formatMinutes, type AttendanceNotLogging, type PersonWorkSchedules } from "@/models/attendance";
import { displayName } from "@/models/user/personName";
import { AddNotLoggingDialog } from "./AddNotLoggingDialog";
import { PeopleRows } from "./PeopleRows";
import { PersonalSchedules } from "./PersonalSchedules";

const listedPerson = (person: PickedUser): AttendanceNotLogging => ({
  id: person.id,
  firstName: person.firstName ?? null,
  lastName: person.lastName ?? null,
  preferredName: person.preferredName ?? null,
  avatarUrl: person.avatarUrl ?? null,
  jobTitle: null,
  canTurnOn: true,
});

const DEFAULT_NORM = 480;
const DEFAULT_START = 540;

/** Settings › Working hours: whether hours are logged, the company's day, and the people it does not fit. */
export const WorkingHoursPage: FC = () => {
  const t = useTranslations("navigation.settingsMenu.items");
  const settings = useCompanySettings();
  const schedules = usePersonalSchedules();
  const notLogging = useAttendanceNotLogging();

  const reads = [settings, schedules, notLogging];
  const failed = reads.find((read) => read.isError && !read.data);
  if (failed) {
    return (
      <SettingsLoadError
        error={failed.error}
        onRetry={() => {
          for (const read of reads) if (read.isError) void read.refetch();
        }}
      />
    );
  }
  if (!settings.data || !schedules.data || !notLogging.data) {
    return (
      <SettingsPage title={t("attendance")}>
        <SettingsSheetSkeleton sections={[1, 2, 1, 1]} />
      </SettingsPage>
    );
  }
  return <WorkingHoursForm settings={settings.data} schedules={schedules.data} notLogging={notLogging.data} />;
};

const WorkingHoursForm: FC<{
  settings: CompanySettings;
  schedules: PersonWorkSchedules[];
  notLogging: AttendanceNotLogging[];
}> = ({ settings, schedules, notLogging }) => {
  const t = useTranslations("attendance");
  const tMenu = useTranslations("navigation.settingsMenu.items");
  const time = useTimeFormatter();
  const switchId = useId();
  const canEdit = useCanAccess("SETTINGS.GENERAL", "EDIT");
  const canEditPeople = useCanAccess("PEOPLE.PROFILE", "EDIT");
  const update = useUpdateCompanySettings();
  const setLogsHours = useSetLogsHours();
  const queryClient = useQueryClient();
  const invalidateAttendance = useInvalidateAttendance();

  const day = usePlaceDraft(
    {
      on: settings.attendanceEnabled !== false,
      start: clockOfMinutes(settings.workdayStartMinutes ?? DEFAULT_START),
      length: formatMinutes(settings.dailyNormMinutes ?? DEFAULT_NORM),
    },
    settings.version,
  );
  const [added, setAdded] = useState<PickedUser[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refusal, setRefusal] = useState<unknown>(null);

  const { on, start, length } = day.values;
  const listed = [...notLogging.filter((one) => !removed.includes(one.id)), ...added];
  const listedIds = new Set(listed.map((one) => one.id));
  const changes = day.changes + added.length + removed.length;
  const dirty = changes > 0;
  const guard = useUnsavedChangesGuard(dirty);

  const startMinutes = minutesOfDay(start);
  const lengthMinutes = parseDuration(length);
  const lengthWrong = lengthMinutes === null || lengthMinutes < 1 || lengthMinutes > 24 * 60;

  /** The read behind the list answers a moment later; until then a saved person must not jump back. */
  const keepList = (next: (list: AttendanceNotLogging[]) => AttendanceNotLogging[]) =>
    queryClient.setQueryData<AttendanceNotLogging[]>(attendanceQueryKeys.notLogging, (list) => next(list ?? []));

  const save = async (): Promise<boolean> => {
    setTried(true);
    setRefusal(null);
    if (on && canEdit && (startMinutes === null || lengthWrong)) return false;
    if (!dirty) return true;
    setSaving(true);
    try {
      if (day.dirty) {
        await update.mutateAsync({
          timezone: settings.timezone,
          workingDays: settings.workingDays,
          weekStartDay: settings.weekStartDay,
          attendanceEnabled: on,
          // Turned off, the fields are out of sight: what was typed in them is not what is being saved.
          ...(on && { workdayStartMinutes: startMinutes!, dailyNormMinutes: lengthMinutes! }),
          version: day.version!,
        });
        day.clear();
        void queryClient.invalidateQueries({ queryKey: USER_SETTINGS_QK });
        void invalidateAttendance();
      }
      // One at a time, and off the list as each lands: what a refusal leaves behind is what is still to be saved.
      for (const person of added) {
        await setLogsHours.mutateAsync({ userId: person.id, logsHours: false });
        keepList((list) => [...list.filter((one) => one.id !== person.id), listedPerson(person)]);
        setAdded((before) => before.filter((one) => one.id !== person.id));
      }
      for (const userId of removed) {
        await setLogsHours.mutateAsync({ userId, logsHours: true });
        keepList((list) => list.filter((one) => one.id !== userId));
        setRemoved((before) => before.filter((one) => one !== userId));
      }
      setTried(false);
      return true;
    } catch (caught) {
      day.refused(caught);
      setRefusal(caught);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingsPage title={tMenu("attendance")}>
      {day.savedElsewhere && <SavedElsewhere />}
      <SettingsSheet>
        <SettingsSection icon={Clock01Icon} title={t("workingHours.attendance")}>
          {canEdit ? (
            <div className="flex min-h-10 items-center justify-between gap-6">
              <label htmlFor={switchId} className="text-body text-primary">{t("workingHours.logs")}</label>
              <Switch id={switchId} checked={on} disabled={saving} onCheckedChange={(next) => day.change({ on: next })} />
            </div>
          ) : (
            <p className="flex min-h-10 items-center text-record text-primary">{t(on ? "workingHours.logs" : "workingHours.logsOff")}</p>
          )}
        </SettingsSection>

        {on && (
          <>
            <SettingsSection icon={Sun03Icon} title={t("workday.title")}>
              {canEdit ? (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="w-[140px]">
                      <SettingsField
                        label={t("workday.startsAt")}
                        htmlFor="workday-start"
                        error={tried && startMinutes === null ? t("workday.startInvalid") : null}
                      >
                        <TimePicker id="workday-start" value={start} disabled={saving} onChange={(next) => day.change({ start: next })} />
                      </SettingsField>
                    </div>
                    <div className="w-[140px]">
                      <SettingsField
                        label={t("workday.length")}
                        htmlFor="workday-length"
                        error={tried && lengthWrong ? t("workday.invalid") : null}
                      >
                        <Input
                          id="workday-length"
                          className="tabular-nums"
                          value={length}
                          disabled={saving}
                          aria-invalid={(tried && lengthWrong) || undefined}
                          onChange={(event) => day.change({ length: event.target.value })}
                        />
                      </SettingsField>
                    </div>
                  </div>
                  <p className="text-hint text-tertiary">{t("workingHours.hint")}</p>
                </div>
              ) : (
                <p className="flex min-h-10 items-center text-record text-primary">
                  {t("workingHours.view", { time: time.ofDay(start), length })}
                </p>
              )}
            </SettingsSection>

            <SettingsSection icon={UserTime01Icon} title={t("workingHours.personal")}>
              <PersonalSchedules people={schedules} canAdd={canEditPeople} />
            </SettingsSection>

            <SettingsSection icon={UserRemove01Icon} title={t("workingHours.notLogging")}>
              <PeopleRows
                rows={listed.map((person) => {
                  const mine = !("canTurnOn" in person) || person.canTurnOn;
                  return {
                    person,
                    remove:
                      mine && !saving
                        ? {
                            label: t("workingHours.takeOff", { name: displayName(person) }),
                            onClick: () =>
                              "canTurnOn" in person
                                ? setRemoved((before) => [...before, person.id])
                                : setAdded((before) => before.filter((one) => one.id !== person.id)),
                          }
                        : undefined,
                  };
                })}
                empty={t("workingHours.nobody")}
                add={canEditPeople ? { label: t("workingHours.addPeople"), onClick: () => setAdding(true) } : undefined}
              />
            </SettingsSection>
          </>
        )}

        {(canEdit || canEditPeople) && (
          <SettingsSaveRow dirty={dirty} saving={saving} error={saveRefusal(refusal)} onSave={() => void save()} />
        )}
      </SettingsSheet>

      <AddNotLoggingDialog
        open={adding}
        onClose={() => setAdding(false)}
        listed={listedIds}
        onAdd={(people) => {
          // Taken off and put back before Save is no change.
          const back = people.filter((one) => removed.includes(one.id)).map((one) => one.id);
          setRemoved((before) => before.filter((id) => !back.includes(id)));
          setAdded((before) => [...before, ...people.filter((one) => !back.includes(one.id))]);
        }}
      />
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changes={changes}
      />
    </SettingsPage>
  );
};
