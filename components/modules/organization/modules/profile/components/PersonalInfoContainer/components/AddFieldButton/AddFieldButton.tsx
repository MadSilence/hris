"use client";

import { useTranslations } from "next-intl";

/** "Add" in an empty field's row: opens Edit on that field. */
export function AddFieldButton({ label, onClick }: { label: string; onClick: () => void }) {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("profile.record.addField", { field: label })}
      className="font-medium text-accent-text hover:underline"
    >
      {tCommon("actions.add")}
    </button>
  );
}
