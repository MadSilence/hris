"use client";

import { redirect } from "next/navigation";
import { useAccess } from "@/components/auth/useAccess";
import { EXPORT_GRANTS, holdsAny, IMPORT_GRANTS, ImportExportPage } from "@/components/modules/settings/modules/importExport";
import { PeopleImportContainer } from "@/components/modules/settings/modules/peopleImport";

export default function ImportSettingsPage() {
  const { access } = useAccess();
  // The menu has one entry for both pages, and it leads here.
  if (access && !holdsAny(access, IMPORT_GRANTS) && holdsAny(access, EXPORT_GRANTS)) redirect("/settings/general/export");
  return (
    <ImportExportPage current="import">
      <PeopleImportContainer />
    </ImportExportPage>
  );
}
