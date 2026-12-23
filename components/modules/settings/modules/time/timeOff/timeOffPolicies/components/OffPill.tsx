"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";

/** A policy that is off: neither a warning nor the end of it, so gray with a plain dot. */
export const OffPill: FC = () => {
  const t = useTranslations("timeOff.policyPage");
  return (
    <span data-slot="status-badge" className="inline-flex h-[22px] w-fit shrink-0 items-center gap-1.5 rounded-pill bg-mist px-2 text-hint font-medium text-secondary">
      <span aria-hidden className="size-1.5 rounded-pill bg-status-inactive-icon" />
      {t("off")}
    </span>
  );
};
