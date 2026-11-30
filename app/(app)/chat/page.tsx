import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/EmptyState";

/**
 * `/chat` — the sidebar's Chat item (sidebar spec, D3). The general AI chat is not designed yet (Ulia, 30 Nov): until
 * it is, the product's coming-soon page, centred in the free area. The day the chat is drawn this page is replaced.
 */
export default async function ChatPage() {
  const t = await getTranslations("navigation");
  return <EmptyState scene="coming-soon" title={t("chat.unavailableTitle")} description={t("chat.unavailableLine")} />;
}
