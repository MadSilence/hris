import { getTranslations } from "next-intl/server";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { PageGate } from "@/components/auth/PageGate";
import { LeaverRetentionSettings } from "@/components/modules/settings/modules/dataPrivacy";

const DataPrivacySettingsPage = async () => {
  const t = await getTranslations("settings");
  return (
    <PageGate resource="SETTINGS.GENERAL" action="VIEW">
      <div className="space-y-6">
        <SettingsPageHeader title={t("dataPrivacy.title")} backHref="/settings"/>
        <LeaverRetentionSettings/>
      </div>
    </PageGate>
  );
};

export default DataPrivacySettingsPage;
