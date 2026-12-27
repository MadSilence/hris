"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAccess } from "@/components/auth/useAccess";
import { CompanyProfileSettingsComponent } from "@/components/modules/settings/modules/general/companyProfile/components/CompanyProfileSettingsComponent";
import {
  useCompanySettings,
  useUpdateCompanyGeneral,
} from "@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings";
import { useHolidayCalendars } from "@/components/modules/publicHolidays/data";
import { SettingsLoadError, SettingsPage, SettingsSheetSkeleton } from "@/components/modules/settings/shared/SettingsSheet";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import type { UpdateCompanyGeneralRequest } from "@/api/modules/company/dto/CompanyDTO";
import { isSavedElsewhere, saveRefusal } from "@/lib/errors/savedElsewhere";
import { canAccess } from "@/models/access";

export default function CompanyProfileSettingsContainer() {
  const t = useTranslations("settings");
  const { access } = useAccess();
  const { company, isLoading: companyLoading, refreshCompany } = useCompanyData();
  const settings = useCompanySettings();
  const seesCalendars = canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "VIEW" });
  const calendars = useHolidayCalendars(seesCalendars);
  const update = useUpdateCompanyGeneral();
  const router = useRouter();

  const failed = [settings, calendars].find((query) => query.isError);
  if (failed) {
    return (
      <SettingsLoadError
        error={failed.error}
        onRetry={() => {
          for (const query of [settings, calendars]) if (query.isError) void query.refetch();
        }}
      />
    );
  }

  const waiting = companyLoading || !company || !settings.data || (seesCalendars && !calendars.data);
  if (waiting) {
    return (
      <SettingsPage title={t("company.title")}>
        <SettingsSheetSkeleton sections={[3, 4, 1]} />
      </SettingsPage>
    );
  }

  const save = async (body: UpdateCompanyGeneralRequest) => {
    const saved = await update.mutateAsync(body).catch(async (refusal: unknown) => {
      // The page keeps what was typed and needs what the colleague saved.
      if (isSavedElsewhere(refusal)) await Promise.all([refreshCompany(), settings.refetch()]);
      throw refusal;
    });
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
      canEdit={canAccess({ access, resource: "SETTINGS.GENERAL", action: "EDIT" })}
      canEditCalendar={canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "EDIT" })}
      onSave={save}
      saving={update.isPending}
      error={saveRefusal(update.error)}
    />
  );
}
