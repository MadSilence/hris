"use client";

import { useTranslations } from "next-intl";
import { Banner } from "@/components/desact/alert";
import { useDateFormatter } from "@/lib/date";

/** Over every tab of an erased leaver: why the record is bare and why nothing on it can be added or changed. */
export function ErasedNotice({ erasedAt }: { erasedAt: string }) {
  const t = useTranslations("organization.profile.erased");
  const formatDate = useDateFormatter();
  return (
    <div className="flex-none pb-6" data-test="profile-erased">
      <Banner title={t("title", { date: formatDate(erasedAt, { style: "medium" }) })}>{t("body")}</Banner>
    </div>
  );
}
