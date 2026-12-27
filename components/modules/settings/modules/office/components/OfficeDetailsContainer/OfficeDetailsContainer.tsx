"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Building03Icon, Calendar03Icon, Location01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Input } from "@/components/desact/input";
import { Switch } from "@/components/desact/switch";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ActionStatus } from "@/components/models/ActionStatus";
import { CalendarField } from "@/components/modules/publicHolidays/CalendarField";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { useHolidayCalendars, useHolidayWay, useOfficeHolidayCalendar } from "@/components/modules/publicHolidays/data";
import { HeadquartersMark } from "@/components/modules/settings/modules/office/components/HeadquartersMark";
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
} from "@/components/modules/settings/modules/places";
import {
  SavedElsewhere,
  SettingsField,
  SettingsLoadError,
  SettingsNotFound,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
  SettingsValue,
} from "@/components/modules/settings/shared/SettingsSheet";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { useDisplayLanguage } from "@/lib/date";
import { isSavedElsewhere, saveRefusal } from "@/lib/errors/savedElsewhere";
import { canAccess } from "@/models/access";
import { countryName } from "@/models/attribute/managedCatalogs";
import type { Office } from "@/models/office";
import type { PlacePerson } from "@/models/place";
import { sameChoice, tidyChoice } from "@/models/publicHolidays/calendarChoice";
import type { CalendarChoice, HolidayCalendar, HolidayWaySettings } from "@/models/publicHolidays/holidayCalendars";
import { displayName } from "@/models/user/personName";

/**
 * The calendar the office gives: the line of the mix that names it while the company is on the mix, else its own. A row
 * nobody has saved is only a suggestion, and such an office gives the company's calendar.
 */
const officeCalendar = (way: HolidayWaySettings, officeId: string): CalendarChoice => {
  const inMix = way.way === "MIX" ? way.mix.find((line) => line.kind === "OFFICE" && line.ref === officeId) : undefined;
  const row = inMix ?? way.offices.find((line) => line.ref === officeId);
  return row?.decided ? tidyChoice(row.choice) : { kind: "COMPANY_CALENDAR" };
};

/** Whether people get holidays by their office now, or the mix has a line for this one. */
const isOfficeAsked = (way: HolidayWaySettings, officeId: string): boolean =>
  way.way === "BY_OFFICE" ||
  (way.way === "MIX" && way.mix.some((line) => line.kind === "OFFICE" && line.ref === officeId));

const valuesOf = (office: Office, calendar: CalendarChoice | null) => ({
  ...addressValues(office),
  name: office.name,
  headquarters: office.headquarters,
  manager: (office.manager ?? null) as PlacePerson | null,
  email: office.email ?? "",
  phone: office.phone ?? "",
  calendar,
});

export default function OfficeDetailsContainer({ officeId }: { officeId: string }) {
  const t = useTranslations("structure");
  const { access } = useAccess();
  const offices = useOffice();
  const seesCalendars = canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "VIEW" });
  // Who gets what is read by whoever may change it; anybody else reads this office's calendar alone.
  const givesCalendars = canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "EDIT" });
  const way = useHolidayWay(givesCalendars);
  const given = useOfficeHolidayCalendar(officeId, seesCalendars && !givesCalendars);
  const calendars = useHolidayCalendars(seesCalendars);

  // The rights kept in the browser may be older than the server's: a read refused under them stops counting once they arrive.
  const reads = [offices, ...(givesCalendars ? [way] : [given]), ...(seesCalendars ? [calendars] : [])];
  const failed = reads.find((query) => query.isError && query.data === undefined);
  if (failed) {
    return (
      <SettingsLoadError
        error={failed.error}
        onRetry={() => {
          for (const query of reads) if (query.isError) void query.refetch();
        }}
      />
    );
  }
  const steps = [{ label: t("places.title"), href: PLACES.offices.href }];
  const office = offices.data?.find((one) => one.id === officeId);
  if (offices.data && !office) {
    return <SettingsNotFound scene="office" title={t("offices.details.notFound")} steps={steps} openLabel={t("offices.details.openAll")} />;
  }
  if (!office || (seesCalendars && (!(way.data ?? given.data) || !calendars.data))) {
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
      calendars={calendars.data ?? []}
      calendar={office.archived ? null : way.data ? officeCalendar(way.data, office.id) : (given.data ?? null)}
      canGiveCalendar={givesCalendars}
      calendarInUse={!way.data || isOfficeAsked(way.data, office.id)}
    />
  );
}

const OfficeDetails: React.FC<{
  office: Office;
  calendars: HolidayCalendar[];
  /** Null for a reader who may not see calendars, and for an archived office: the section is left out. */
  calendar: CalendarChoice | null;
  canGiveCalendar: boolean;
  calendarInUse: boolean;
}> = ({ office, calendars, calendar, canGiveCalendar, calendarInUse }) => {
  const t = useTranslations("structure.offices");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const tPerson = useTranslations("holidays.person");
  const language = useDisplayLanguage();
  const id = React.useId();
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "ORG.OFFICE", action: "EDIT" }) && !office.archived;

  const update = useUpdateOfficeAction();
  const archive = useArchiveOfficeAction();
  const restore = useRestoreOfficeAction();
  const remove = useDeleteOfficeAction();
  const draft = usePlaceDraft(valuesOf(office, calendar), office.version);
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
    const { manager, calendar: picked, name, ...rest } = values;
    try {
      const result = await update.mutateAsync({
        id: office.id,
        ...rest,
        name: name.trim(),
        ...(manager ? { managerUserId: manager.id } : { clearManager: true }),
        ...(picked && !sameChoice(picked, draft.from.calendar) && { holidayCalendar: picked }),
        version: draft.version,
      });
      if (result.status !== ActionStatus.SUCCESS) {
        draft.refused(result);
        return false;
      }
      draft.clear();
      setTried(false);
      return true;
    } catch {
      return false;
    }
  };

  const givenCalendar = calendars.find((one) => one.id === values.calendar?.calendarId);
  const calendarLabel =
    values.calendar?.kind === "COMPANY_CALENDAR"
      ? tPerson("companyCalendar")
      : values.calendar?.kind === "NO_HOLIDAYS"
        ? tPerson("noHolidays")
        : givenCalendar?.name;

  return (
    <>
      <PlacePage
        kind="offices"
        place={office}
        mark={office.headquarters && <HeadquartersMark size="lg" />}
        archive={archive}
        restore={restore}
        remove={remove}
        archiveNote={[office.headquarters && t("archive.headquarters"), t("archive.holidays")].filter(Boolean).join(" ")}
      >
        {draft.savedElsewhere && <SavedElsewhere />}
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

          {values.calendar && (
            <SettingsSection icon={Calendar03Icon} title={t("holidays.title")}>
              {canEdit && canGiveCalendar ? (
                <SettingsField label={t("holidays.calendar")} htmlFor={`${id}-calendar`} hint={t(calendarInUse ? "holidays.hint" : "holidays.hintNotInUse")}>
                  <CalendarField
                    id={`${id}-calendar`}
                    value={values.calendar}
                    onChange={(choice) => change({ calendar: tidyChoice(choice) })}
                    extra={[
                      { kind: "COMPANY_CALENDAR", label: tPerson("companyCalendar") },
                      { kind: "NO_HOLIDAYS", label: tPerson("noHolidays") },
                    ]}
                    fallbackLabel={givenCalendar?.name}
                    disabled={update.isPending}
                  />
                </SettingsField>
              ) : (
                <SettingsValue
                  label={t("holidays.calendar")}
                  value={calendarLabel && (
                    <span className="flex items-center gap-2">
                      {givenCalendar && <CalendarMark calendar={givenCalendar} size={20} />}
                      {calendarLabel}
                    </span>
                  )}
                />
              )}
            </SettingsSection>
          )}

          {canEdit && (
            <SettingsSaveRow
              dirty={draft.dirty}
              saving={update.isPending}
              error={draft.dirty ? (isSavedElsewhere(refused) ? null : (refused?.errorMessage ?? saveRefusal(update.error))) : null}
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
        changes={draft.changes}
      />
    </>
  );
};
