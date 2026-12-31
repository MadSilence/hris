"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";

/**
 * What a path of a split is called wherever it is named: its own name, else "Path 2" by its place — or "Anyone else"
 * for the way of whoever fits no path, which has no place (`index` null).
 */
export const usePathName = (): ((name: string | null | undefined, index: number | null) => string) => {
  const t = useTranslations("automations");
  return useCallback(
    (name, index) => name?.trim() || (index === null ? t("pathOtherwise") : t("pathDefault", { n: index + 1 })),
    [t],
  );
};
