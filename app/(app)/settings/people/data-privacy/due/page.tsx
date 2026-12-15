import { getTranslations } from "next-intl/server";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { PageGate } from "@/components/auth/PageGate";
import { DueForDeletion } from "@/components/modules/settings/modules/dataPrivacy";

const DueForDeletionPage = async () => {
  const t = await getTranslations("settings");
  return (
    <PageGate resource="PEOPLE.PROFILE" action="MANAGE">
      <div className="space-y-6">
        <SettingsPageHeader
          title={t("dataPrivacy.due.title")}
          backHref="/settings/people/data-privacy"
          backLabel={t("dataPrivacy.title")}
        />
        <DueForDeletion/>
      </div>
    </PageGate>
  );
};

export default DueForDeletionPage;
