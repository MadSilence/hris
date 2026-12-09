import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/EmptyState";

/** `/chat`: the general AI chat is not designed yet, so the product's coming-soon page stands in, centred. */
export default async function ChatPage() {
  const t = await getTranslations("navigation");
  return <EmptyState scene="coming-soon" title={t("chat.unavailableTitle")} description={t("chat.unavailableLine")} />;
}
