"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { SettingsRow, SettingsSheet, SettingsTable } from "@/components/ui/SettingsSheet";
import { showError } from "@/lib/errors/errorToast";
import {
  useAddDocumentCategoryStarters,
  useDocumentCategoryStarters,
} from "@/components/modules/settings/modules/documentCategories/hooks/useDocumentCategoryMutations";
import { CategoryName, CategoryRules, useCategoryColumns } from "./CategoryCells";

/** The usual categories, for a company that has none: all ticked, and the button counts the ticks. */
export const CategoryStarters: React.FC = () => {
  const t = useTranslations("settings.documentCategories");
  const starters = useDocumentCategoryStarters();
  const add = useAddDocumentCategoryStarters();
  const [left, setLeft] = React.useState<ReadonlySet<string>>(new Set());
  const columns = useCategoryColumns();
  const all = starters.data ?? [];
  const picked = all.filter((starter) => !left.has(starter.key));

  return (
    <SettingsSheet className="max-w-[1100px] overflow-hidden">
      <div className="flex min-h-24 items-center justify-between gap-4 px-[34px] py-5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-section-title text-primary">{t("emptyTitle")}</h2>
          <p className="text-body text-secondary">{t("starters.line")}</p>
        </div>
        {picked.length > 0 && (
          <Button
            glyph="add"
            type="button"
            loading={add.isPending}
            onClick={() => add.mutate(picked.map((starter) => starter.key), { onError: showError })}
          >
            {t("starters.add", { all: picked.length === all.length ? "yes" : "no", count: picked.length })}
          </Button>
        )}
      </div>
      <SettingsTable label={t("emptyTitle")} loading={starters.isLoading} columns={[{ label: "", width: "20px" }, ...columns]}>
        {all.map((starter) => (
          <SettingsRow key={starter.key} row={starter.key}>
            <span role="cell" className="flex">
              <Checkbox
                aria-label={t("starters.pick", { name: starter.name })}
                checked={!left.has(starter.key)}
                onCheckedChange={(on) => {
                  const next = new Set(left);
                  if (on === true) next.delete(starter.key);
                  else next.add(starter.key);
                  setLeft(next);
                }}
              />
            </span>
            <span role="cell" className="min-w-0">
              <CategoryName name={starter.name} />
            </span>
            <CategoryRules category={starter} />
          </SettingsRow>
        ))}
      </SettingsTable>
    </SettingsSheet>
  );
};
