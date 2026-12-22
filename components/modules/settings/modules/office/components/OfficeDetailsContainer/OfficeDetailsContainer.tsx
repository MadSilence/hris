"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Building03Icon, Calendar03Icon, Location01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import { useAccess } from "@/components/auth/useAccess";
import { Input } from "@/components/desact/input";
import { Switch } from "@/components/desact/switch";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ActionStatus } from "@/components/models/ActionStatus";
import { HeadquartersMark } from "@/components/modules/settings/modules/office/components/HeadquartersMark";
import { ArchiveOfficeModal } from "@/components/modules/settings/modules/office/components/modals/ArchiveOfficeModal";
import { DeleteOfficeModal } from "@/components/modules/settings/modules/office/components/modals/DeleteOfficeModal";
import {
  useArchiveOfficeAction,
  useRestoreOfficeAction,
} from "@/components/modules/settings/modules/office/hooks/useArchiveOfficeAction";
import { useDeleteOfficeAction } from "@/components/modules/settings/modules/office/hooks/useDeleteOfficeAction";
import { useOffice } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { useUpdateOfficeAction } from "@/components/modules/settings/modules/office/hooks/useUpdateOfficeAction";
import {
  AddressFields,
  addressLine,
  addressValues,
  PlacePage,
  PLACES,
  usePlaceDraft,
  type PlaceDialogProps,
} from "@/components/modules/settings/modules/places";
import { useHolidayCalendarBinding } from "@/components/modules/settings/modules/time/publicHolidays/hooks/useHolidayCalendarBinding";
import { usePublicHolidayCalendars } from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars";
import {
  SettingsField,
  SettingsLoadError,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
  SettingsValue,
} from "@/components/modules/settings/shared/SettingsSheet";
import { useDetachedPeopleImpact } from "@/components/modules/settings/shared/DetachedPeopleNotice";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useDisplayLanguage } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { canAccess } from "@/models/access";
import { countryName } from "@/models/attribute/managedCatalogs";
import type { Office } from "@/models/office";
import type { PlacePerson } from "@/models/place";
import { displayName } from "@/models/user/personName";

const valuesOf = (office: Office, calendarId: string | null) => ({
  ...addressValues(office),
  name: office.name,
  headquarters: office.headquarters,
  manager: (office.manager ?? null) as PlacePerson | null,
  email: office.email ?? "",
  phone: office.phone ?? "",
  calendarId,
});

export default function OfficeDetailsContainer({ officeId }: { officeId: string }) {
  const t = useTranslations("structure");
  const { access } = useAccess();
  const offices = useOffice();
  const seesCalendars = canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "VIEW" });
  const binding = useHolidayCalendarBinding("OFFICE", officeId, seesCalendars);
  const calendars = usePublicHolidayCalendars({ enabled: seesCalendars });

  const failed = [offices, binding, calendars].find((query) => query.isError);
  if (failed) {
    return (
      <SettingsLoadError
        error={failed.error}
        onRetry={() => {
          for (const query of [offices, binding, calendars]) if (query.isError) void query.refetch();
        }}
      />
    );
  }
  const steps = [{ label: t("places.title"), href: PLACES.offices.href }];
  const office = offices.data?.find((one) => one.id === officeId);
  if (offices.data && !office) {
    return (
      <SettingsPage title={t("offices.details.notFound")} steps={steps}>
        <EmptyState scene="office" title={t("offices.details.notFound")} description={t("places.notFoundText")} />
      </SettingsPage>
    );
  }
  if (!office || (seesCalendars && (!binding.data || !calendars.data))) {
    return (
      <SettingsPage title={office?.name ?? ""} steps={steps}>
        <SettingsSheetSkeleton sections={[3, 3, 2, 1]} />
      </SettingsPage>
    );
  }
  return (
    <OfficeDetails
      key={office.id}
      office={office}
      calendars={
        seesCalendars
          ? (calendars.data ?? [])
              .filter((one) => one.status !== PublicHolidayCalendarStatus.Archived || one.id === binding.data?.calendarId)
              .map((one) => ({
                value: one.id,
                label: one.name,
                icon: <CountryFlag countryCode={one.sourceCountryCode} className="size-[18px] rounded-pill" />,
              }))
          : null
      }
      calendar={{ id: binding.data?.calendarId ?? null, name: binding.data?.calendarName ?? null }}
    />
  );
}

const OfficeDetails: React.FC<{
  office: Office;
  /** Null for a reader who may not see calendars: the section is left out. */
  calendars: { value: string; label: string; icon: React.ReactNode }[] | null;
  calendar: { id: string | null; name: string | null };
}> = ({ office, calendars, calendar }) => {
  const t = useTranslations("structure.offices");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const tHolidays = useTranslations("settings.company.holidays");
  const language = useDisplayLanguage();
  const id = React.useId();
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "ORG.OFFICE", action: "EDIT" }) && !office.archived;
  const canEditCalendar = canEdit && canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "EDIT" });

  const update = useUpdateOfficeAction();
  const archive = useArchiveOfficeAction();
  const restore = useRestoreOfficeAction();
  const remove = useDeleteOfficeAction();
  const draft = usePlaceDraft(valuesOf(office, calendar.id), office.version);
  const { values, change } = draft;
  const [tried, setTried] = React.useState(false);
  const guard = useUnsavedChangesGuard(draft.dirty);

  const refused = update.data?.status === ActionStatus.ERROR ? update.data : null;
  const errors = refused?.fieldErrors ?? {};
  const nameError = tried && !values.name.trim() ? t("create.nameRequired") : errors.name;

  const save = async (): Promise<boolean> => {
    setTried(true);
    if (!values.name.trim()) return false;
    if (!draft.dirty) return true;
    const { manager, calendarId, name, ...rest } = values;
    try {
      const result = await update.mutateAsync({
        id: office.id,
        ...rest,
        name: name.trim(),
        ...(manager ? { managerUserId: manager.id } : { clearManager: true }),
        ...(calendarId !== calendar.id && { holidayCalendar: { calendarId } }),
        version: draft.version,
      });
      if (result.status !== ActionStatus.SUCCESS) return false;
      draft.clear();
      setTried(false);
      return true;
    } catch {
      return false;
    }
  };

  const calendarValue = calendars?.find((one) => one.value === values.calendarId);

  return (
    <>
      <PlacePage
        kind="offices"
        place={office}
        mark={office.headquarters && <HeadquartersMark size="lg" />}
        archive={archive}
        restore={restore}
        remove={remove}
        archiveDialog={(props) => <ArchiveOfficeModal {...props} office={office} />}
        deleteDialog={(props) => <DeleteOffice {...props} office={office} />}
      >
        <SettingsSheet>
          <SettingsSection icon={Building03Icon} title={tPlaces("general")}>
            {canEdit ? (
              <>
                <SettingsField label={tCommon("fields.name")} htmlFor={`${id}-name`} error={nameError}>
                  <Input
                    id={`${id}-name`}
                    value={values.name}
                    maxLength={200}
                    onChange={(event) => change({ name: event.target.value })}
                    aria-invalid={Boolean(nameError) || undefined}
                    disabled={update.isPending}
                  />
                </SettingsField>
                <SettingsField label={t("manager")} htmlFor={`${id}-manager`} error={errors.managerUserId}>
                  <UserPickerField
                    id={`${id}-manager`}
                    value={values.manager}
                    onChange={(person) => change({ manager: person })}
                    disabled={update.isPending}
                  />
                </SettingsField>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`${id}-headquarters`} className="text-label text-primary">{t("headquarters")}</label>
                    <p id={`${id}-headquarters-hint`} className="text-hint text-tertiary">{t("headquartersHint")}</p>
                  </div>
                  <Switch
                    id={`${id}-headquarters`}
                    aria-describedby={`${id}-headquarters-hint`}
                    checked={values.headquarters}
                    onCheckedChange={(headquarters) => change({ headquarters })}
                    disabled={update.isPending}
                  />
                </div>
              </>
            ) : (
              <>
                <SettingsValue label={tCommon("fields.name")} value={office.name} />
                <SettingsValue label={t("manager")} value={office.manager && displayName(office.manager)} />
              </>
            )}
          </SettingsSection>

          <SettingsSection icon={Location01Icon} title={tPlaces("address")}>
            {canEdit ? (
              <AddressFields value={values} onChange={change} errors={errors} disabled={update.isPending} />
            ) : (
              <SettingsValue
                label={tPlaces("address")}
                value={addressLine(office, office.country ? countryName(office.country, language) : undefined)}
              />
            )}
          </SettingsSection>

          <SettingsSection icon={Mail01Icon} title={t("details.contact")}>
            {canEdit ? (
              <>
                <SettingsField label={tCommon("fields.email")} htmlFor={`${id}-email`} error={errors.email}>
                  <Input
                    id={`${id}-email`}
                    type="email"
                    value={values.email}
                    onChange={(event) => change({ email: event.target.value })}
                    aria-invalid={Boolean(errors.email) || undefined}
                    disabled={update.isPending}
                  />
                </SettingsField>
                <SettingsField label={t("phone")} htmlFor={`${id}-phone`} error={errors.phone}>
                  <Input
                    id={`${id}-phone`}
                    type="tel"
                    value={values.phone}
                    onChange={(event) => change({ phone: event.target.value })}
                    aria-invalid={Boolean(errors.phone) || undefined}
                    disabled={update.isPending}
                  />
                </SettingsField>
              </>
            ) : (
              <>
                <SettingsValue label={tCommon("fields.email")} value={office.email} />
                <SettingsValue label={t("phone")} value={office.phone} />
              </>
            )}
          </SettingsSection>

          {calendars && (
            <SettingsSection icon={Calendar03Icon} title={t("holidays.title")}>
              {canEditCalendar ? (
                <SettingsField label={t("holidays.calendar")} htmlFor={`${id}-calendar`} hint={t("holidays.hint")}>
                  <SearchableSelect
                    id={`${id}-calendar`}
                    options={calendars}
                    value={values.calendarId}
                    onChange={(calendarId) => change({ calendarId })}
                    placeholder={tHolidays("placeholder")}
                    findLabel={tHolidays("find")}
                    disabled={update.isPending}
                  />
                </SettingsField>
              ) : (
                <SettingsValue
                  label={t("holidays.calendar")}
                  value={calendar.name && (
                    <span className="flex items-center gap-2">{calendarValue?.icon}{calendar.name}</span>
                  )}
                />
              )}
            </SettingsSection>
          )}

          {canEdit && (
            <SettingsSaveRow
              dirty={draft.dirty}
              saving={update.isPending}
              error={draft.dirty ? (refused?.errorMessage ?? (update.error ? messageForError(update.error) : null)) : null}
              onSave={() => void save()}
            />
          )}
        </SettingsSheet>
      </PlacePage>

      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changedName={office.name}
      />
    </>
  );
};

const DeleteOffice: React.FC<PlaceDialogProps & { office: Office }> = ({ office, ...props }) => {
  const impact = useDetachedPeopleImpact("offices", office.id, props.isOpen);
  return (
    <DeleteOfficeModal
      {...props}
      office={office}
      impact={impact.data}
      impactLoading={impact.isLoading}
      impactError={impact.isError}
    />
  );
};
