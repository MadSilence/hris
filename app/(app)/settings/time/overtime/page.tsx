import { getTranslations } from "next-intl/server";
import { PageGate } from "@/components/auth/PageGate";
import { OvertimeRulePage } from "@/components/modules/settings/modules/overtime";

export async function generateMetadata() {
  const t = await getTranslations("navigation.settingsMenu.items");
  return { title: t("overtime") };
}

const Page = () => (
  <PageGate resource="SETTINGS.GENERAL" action="VIEW">
    <OvertimeRulePage />
  </PageGate>
);

export default Page;
