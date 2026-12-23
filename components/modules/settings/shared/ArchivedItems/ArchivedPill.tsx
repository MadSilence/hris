"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useShortDates } from "@/lib/date";
import type { ArchivedStamp } from "@/models/archive";

/** When something was archived and by whom. Somebody erased since is not named. */
export const useArchivedLine = () => {
  const t = useTranslations("structure.shared.archived");
  const dates = useShortDates();
  return ({ archivedAt, archivedByName }: ArchivedStamp, about?: string | null): string => {
    const date = archivedAt ? dates.date(archivedAt) : "";
    if (!date) return about || t("undated");
    const place = about ? "after" : "alone";
    return archivedByName ? t("by", { place, about: about ?? "", date, name: archivedByName }) : t("on", { place, about: about ?? "", date });
  };
};

/** Under the title of an archived item's page. */
export const ArchivedPill: React.FC<{ item: ArchivedStamp }> = ({ item }) => (
  <StatusBadge status="archived" label={useArchivedLine()(item)} className="h-[26px] gap-1.5 px-2.5 font-medium" />
);
