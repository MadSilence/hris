"use client";

import { redirect } from "next/navigation";
import { useAccess } from "@/components/auth/useAccess";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { ImportExportPage } from "@/components/modules/settings/modules/importExport";
import { EXPORT_GRANTS, holdsAny, IMPORT_GRANTS } from "@/models/access";
import { PeopleImportContainer } from "@/components/modules/settings/modules/peopleImport";

export default function ImportSettingsPage() {
  const { access } = useAccess();
  const settings = useUserSettings();
  const attendanceOn = settings.data?.attendanceOn !== false;
  // The menu has one entry for both pages, and it leads here.
  if (access && !holdsAny(access, IMPORT_GRANTS) && holdsAny(access, EXPORT_GRANTS, attendanceOn)) redirect("/settings/general/export");
  return (
    <ImportExportPage current="import">
      <PeopleImportContainer />
    </ImportExportPage>
  );
}
