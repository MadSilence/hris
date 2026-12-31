import { getTranslations } from "next-intl/server";
import { PageGate } from "@/components/auth/PageGate";
import { WorkingHoursPage } from "@/components/modules/attendance/schedule";

export async function generateMetadata() {
  const t = await getTranslations("navigation.settingsMenu.items");
  return { title: t("attendance") };
}

const Page = () => (
  <PageGate resource="SETTINGS.GENERAL" action="VIEW">
    <WorkingHoursPage />
  </PageGate>
);

export default Page;
