"use client";

import { useTranslations } from "next-intl";
import { ComingSoonSettingsPage } from "@/components/modules/settings/components/ComingSoonSettingsPage";

export default function SupportSettingsPage() {
  const t = useTranslations("navigation");
  return <ComingSoonSettingsPage title={t("settingsMenu.items.support")} />;
}
