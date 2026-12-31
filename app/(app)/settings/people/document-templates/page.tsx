import { getTranslations } from "next-intl/server";
import { PageGate } from "@/components/auth/PageGate";
import { DocumentTemplatesContainer } from "@/components/modules/settings/modules/documentTemplates";

export async function generateMetadata() {
  const t = await getTranslations("navigation.settingsMenu.items");
  return { title: t("documentTemplates") };
}

export default function DocumentTemplatesPage() {
  return (
    <PageGate resource="PEOPLE.DOCUMENT_TEMPLATES" action="MANAGE">
      <DocumentTemplatesContainer />
    </PageGate>
  );
}
