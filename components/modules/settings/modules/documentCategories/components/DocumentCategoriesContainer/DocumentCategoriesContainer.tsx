"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { DocumentCategoryDTO } from "@/api/modules/documents/dto";
import { Button } from "@/components/desact/button";
import { useDocumentCategories } from "@/components/modules/personalDocuments/hooks/useDocumentCategories";
import { SettingsList, SettingsLoadError, SettingsPage, SettingsRow } from "@/components/ui/SettingsSheet";
import { CategoryName, CategoryRules, useCategoryColumns } from "./CategoryCells";
import { CategoryStarters } from "./CategoryStarters";
import { CategoryWindow } from "./CategoryWindow";
import { DeleteCategoryDialog } from "./DeleteCategoryDialog";

/**
 * Settings › Document categories. A category deleted with "keep" stays on its documents and leaves this list and
 * every picker; a company left with none is offered the usual ones.
 */
export const DocumentCategoriesContainer: React.FC = () => {
  const t = useTranslations("settings.documentCategories");
  const tPages = useTranslations("settings.pages.documents");
  const { data, isLoading, error, refetch } = useDocumentCategories();
  const columns = useCategoryColumns();
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState<DocumentCategoryDTO | "new" | null>(null);
  const [toDelete, setToDelete] = React.useState<DocumentCategoryDTO | null>(null);

  if (error && !data) return <SettingsLoadError error={error} onRetry={() => void refetch()} />;

  const all = (data ?? []).filter((category) => category.isActive);
  const wanted = query.trim().toLocaleLowerCase();
  const shown = all.filter((category) => category.name.toLocaleLowerCase().includes(wanted));

  return (
    <SettingsPage
      title={tPages("title")}
      action={
        <Button glyph="add" type="button" onClick={() => setOpen("new")}>
          {t("add")}
        </Button>
      }
    >
      {!isLoading && all.length === 0 ? (
        <CategoryStarters />
      ) : (
        <SettingsList
          find={t("find")}
          query={query}
          onQuery={setQuery}
          columns={columns}
          loading={isLoading}
          nothingFound={shown.length === 0}
        >
          {shown.map((category) => (
            <SettingsRow key={category.id} row={category.id} opens>
              <span role="cell" className="min-w-0">
                <button
                  type="button"
                  onClick={() => setOpen(category)}
                  className="block w-full min-w-0 text-left outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
                >
                  <CategoryName name={category.name} />
                </button>
              </span>
              <CategoryRules category={category} />
            </SettingsRow>
          ))}
        </SettingsList>
      )}

      {open && (
        <CategoryWindow
          category={open === "new" ? null : open}
          onClose={() => setOpen(null)}
          onDelete={() => {
            if (open !== "new") setToDelete(open);
            setOpen(null);
          }}
        />
      )}
      <DeleteCategoryDialog
        category={toDelete}
        others={all.filter((category) => category.id !== toDelete?.id)}
        onCloseAction={() => setToDelete(null)}
      />
    </SettingsPage>
  );
};
