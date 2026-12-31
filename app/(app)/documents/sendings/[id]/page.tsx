import { getTranslations } from "next-intl/server";
import { SendingContainer } from "@/components/modules/documentSendings";

export async function generateMetadata() {
  const t = await getTranslations("documentSendings");
  return { title: t("send.title") };
}

/** One template sent to many people: who signed, who has not, who was left out. */
export default async function DocumentSendingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SendingContainer sendingId={id} />;
}
