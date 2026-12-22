"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAccess } from "@/components/auth/useAccess";
import { CompanyProfileSettingsComponent } from "@/components/modules/settings/modules/general/companyProfile/components/CompanyProfileSettingsComponent";
import {
  useCompanySettings,
  useUpdateCompanyGeneral,
} from "@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings";
import { useHolidayCalendarBinding } from "@/components/modules/settings/modules/time/publicHolidays/hooks/useHolidayCalendarBinding";
import { usePublicHolidayCalendars } from "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars";
import { SettingsLoadError, SettingsPage, SettingsSheetSkeleton } from "@/components/modules/settings/shared/SettingsSheet";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import type { UpdateCompanyGeneralRequest } from "@/api/modules/company/dto/CompanyDTO";
import { canAccess } from "@/models/access";

export default function CompanyProfileSettingsContainer() {
  const t = useTranslations("settings");
  const { access } = useAccess();
  const { company, isLoading: companyLoading, refreshCompany } = useCompanyData();
  const settings = useCompanySettings();
  const seesCalendars = canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "VIEW" });
  const binding = useHolidayCalendarBinding("COMPANY_DEFAULT", null, seesCalendars);
  const calendars = usePublicHolidayCalendars({ enabled: seesCalendars });
  const update = useUpdateCompanyGeneral();
  const router = useRouter();

  const failed = [settings, binding, calendars].find((query) => query.isError);
  if (failed) {
    return (
      <SettingsLoadError
        error={failed.error}
        onRetry={() => {
          for (const query of [settings, binding, calendars]) if (query.isError) void query.refetch();
        }}
      />
    );
  }

  const waiting = companyLoading || !company || !settings.data || (seesCalendars && (!binding.data || !calendars.data));
  if (waiting) {
    return (
      <SettingsPage title={t("company.title")}>
        <SettingsSheetSkeleton sections={[3, 4, 1]} />
      </SettingsPage>
    );
  }

  const save = async (body: UpdateCompanyGeneralRequest) => {
    const saved = await update.mutateAsync(body);
    await refreshCompany();
    // The language is decided on the server for the whole page: a new one needs the server components and the
    // catalogue rendered again, which a client-side cache update cannot do.
    if (body.settings?.language && body.settings.language !== settings.data.language) router.refresh();
    return saved;
  };

  return (
    <CompanyProfileSettingsComponent
      company={company}
      settings={settings.data}
      calendars={seesCalendars ? (calendars.data ?? []) : null}
      defaultCalendar={binding.data ? { id: binding.data.calendarId, name: binding.data.calendarName } : null}
      canEdit={canAccess({ access, resource: "SETTINGS.GENERAL", action: "EDIT" })}
      canEditCalendar={canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "EDIT" })}
      onSave={save}
      saving={update.isPending}
      error={update.error instanceof Error ? update.error.message : null}
    />
  );
}
