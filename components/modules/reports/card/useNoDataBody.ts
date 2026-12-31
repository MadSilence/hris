"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import type { Scene } from "@/components/illustrations";
import type { ReportCategory } from "../ready/readyReports";
import { CATEGORY_SCENES, NO_DATA_PLACES, noDataTitleKey, type NoDataPlace, type NoDataReason } from "./noDataReason";

export type NoDataBody = {
  state: "noData";
  /** One line, saying why. */
  reason: string;
  /** In place of "Nothing to show yet", where being empty is the answer itself. */
  title?: string;
  scene: Scene;
  /** Only when data can be added and the reader may open the place where it is entered. */
  action?: { label: string; href: string };
};

/** A report with nothing to show, in words: the same on its card, in its window and on Home. */
export const useNoDataBody = () => {
  const t = useTranslations("reports.card.noData");
  const { access } = useAccess();
  return useCallback(
    ({ reason, place }: { reason: NoDataReason; place?: NoDataPlace }, category: ReportCategory): NoDataBody => {
      const where = place ? NO_DATA_PLACES[place] : null;
      const mayOpen = where ? canAccess({ access, resource: where.resource, action: where.action }) : false;
      const titleKey = noDataTitleKey(reason);
      return {
        state: "noData",
        reason: t(`reasons.${reason}`),
        title: titleKey === "title" ? undefined : t(titleKey),
        scene: CATEGORY_SCENES[category],
        action: where && place && mayOpen ? { label: t(`open.${place}`), href: where.href } : undefined,
      };
    },
    [t, access],
  );
};
