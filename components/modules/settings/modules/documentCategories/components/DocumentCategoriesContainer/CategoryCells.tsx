"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { File01Icon } from "@hugeicons/core-free-icons";
import type { DocumentCategoryDTO } from "@/api/modules/documents/dto";
import { Icon } from "@/components/desact/icon";
import { SettingsCell, type SettingsColumn } from "@/components/ui/SettingsSheet";

export const useCategoryColumns = (): SettingsColumn[] => {
  const t = useTranslations("settings.documentCategories");
  const tCommon = useTranslations("common");
  return [
    { label: tCommon("fields.name"), width: "minmax(0,1.6fr)" },
    { label: t("columns.expiry"), width: "minmax(0,1fr)" },
    { label: t("columns.reminder"), width: "minmax(0,1fr)" },
    { label: t("columns.newFiles"), width: "minmax(0,1fr)" },
  ];
};

export const CategoryName: React.FC<{ name: string }> = ({ name }) => (
  <span className="flex min-w-0 items-center gap-3 py-6">
    <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
      <Icon icon={File01Icon} size="md" />
    </span>
    <span title={name} className="truncate text-section-title text-primary">
      {name}
    </span>
  </span>
);

/** What a file of the category is held to: its date, its reminder, who sees it. */
export const CategoryRules: React.FC<{
  category: Pick<DocumentCategoryDTO, "expiryRule" | "remindDaysBefore" | "defaultVisibility">;
}> = ({ category }) => {
  const t = useTranslations("settings.documentCategories");
  return (
    <>
      <SettingsCell quiet>{t(`expiry.${category.expiryRule}`)}</SettingsCell>
      <SettingsCell quiet>
        {category.remindDaysBefore == null ? t("noReminder") : t("daysBefore", { count: category.remindDaysBefore })}
      </SettingsCell>
      <SettingsCell quiet>{t(`newFiles.${category.defaultVisibility ?? "UPLOADER"}`)}</SettingsCell>
    </>
  );
};
