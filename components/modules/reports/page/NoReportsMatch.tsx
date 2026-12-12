"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { EmptyState } from "@/components/feedback/EmptyState";

/**
 * A search of reports that found nothing: the full scene, a way back and a way forward. Unlike the product's
 * no-results block it offers New report, because a report nobody has made yet is the likely reason for the miss.
 */
export const NoReportsMatch: React.FC<{ query: string; onClearSearch: () => void; onNewReport?: () => void }> = ({
  query,
  onClearSearch,
  onNewReport,
}) => {
  const t = useTranslations("reports");
  return (
    <EmptyState
      scene="no-results"
      title={t("search.noneTitle", { query: query.trim() })}
      description={onNewReport ? t("search.noneLine") : t("search.noneLineReader")}
      action={
        <span className="flex items-center gap-2.5">
          <Button type="button" variant="secondary" onClick={onClearSearch}>
            {t("search.clear")}
          </Button>
          {onNewReport ? (
            <Button type="button" glyph="add" onClick={onNewReport}>
              {t("page.newReport")}
            </Button>
          ) : null}
        </span>
      }
    />
  );
};
