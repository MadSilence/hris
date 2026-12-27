"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

/**
 * How much of a limited field is used, under the field at its right corner. Point the field's `aria-describedby` at `id`.
 */
export const CharCount: React.FC<{ id?: string; count: number; max: number }> = ({ id, count, max }) => {
  const t = useTranslations("common.charCount");
  return (
    <p id={id} data-slot="char-count" className="text-right text-hint text-tertiary tabular-nums">
      <span aria-hidden>{t("shown", { count, max })}</span>
      <span className="sr-only">{t("said", { count, max })}</span>
    </p>
  );
};
