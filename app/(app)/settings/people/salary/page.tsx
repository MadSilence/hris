import { getTranslations } from "next-intl/server";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import PageDescription from "@/components/ui/PageDescription/PageDescription";
import { PageGate } from "@/components/auth/PageGate";
import { PayPeriodStartDay } from "@/components/modules/settings/modules/salary";

export async function generateMetadata() {
  const t = await getTranslations("navigation.settingsMenu.items");
  return { title: t("salary") };
}

const SalarySettingsPage = async () => {
  const t = await getTranslations("salary");
  const tMenu = await getTranslations("navigation.settingsMenu.items");
  return (
    <PageGate resource="SETTINGS.GENERAL" action="VIEW">
      <div className="space-y-6">
        <div className="space-y-4">
          <SettingsPageHeader title={tMenu("salary")} backHref="/settings"/>
          <PageDescription className="text-body text-tertiary/90">{t("settings.description")}</PageDescription>
        </div>
        <PayPeriodStartDay/>
      </div>
    </PageGate>
  );
};

export default SalarySettingsPage;
