"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download04Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { SettingsPage, SettingsTabs } from "@/components/ui/SettingsSheet";
import { EXPORT_GRANTS, holdsAny, IMPORT_GRANTS } from "@/models/access";

type Tab = "import" | "export";

/** Settings › Import and export: the title and the tabs the reader may use, the open one always among them. */
export const ImportExportPage: React.FC<{ current: Tab; children: React.ReactNode }> = ({ current, children }) => {
  const t = useTranslations("settings");
  const title = useTranslations("navigation")("settingsMenu.items.importExport");
  const { access } = useAccess();
  const attendanceOn = useUserSettings().data?.attendanceOn !== false;
  const tabs = [
    { id: "import", label: t("importExport.tabs.import"), href: "/settings/general/import", icon: Upload04Icon, grants: IMPORT_GRANTS },
    { id: "export", label: t("importExport.tabs.export"), href: "/settings/general/export", icon: Download04Icon, grants: EXPORT_GRANTS },
  ].filter((tab) => tab.id === current || holdsAny(access, tab.grants, attendanceOn));
  return (
    <SettingsPage title={title} tabs={<SettingsTabs label={title} tabs={tabs.map(({ grants: _grants, ...tab }) => tab)} current={current} />}>
      {children}
    </SettingsPage>
  );
};
