"use client";

import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/feedback/EmptyState";
import PageTitle from "@/components/layout/PageTitle";

/** SL14: opened by a link without the salary right — the title, then "Not available to you". */
export function SalaryNoAccess() {
  const t = useTranslations("salary");
  return (
    <div className="flex h-(--page-fill-height) min-h-0 flex-col">
      <PageTitle>{t("page.title")}</PageTitle>
      <EmptyState scene="policies" title={t("page.noAccess")} description={t("page.noAccessDescription")} />
    </div>
  );
}
