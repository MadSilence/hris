"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";

const DASH = "—";

/**
 * A figure hidden because its group is under five: the empty-value dash, the reason in the light tooltip. The
 * group's count of people is shown beside it as usual — only the figure goes.
 */
export const SuppressedValue: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("common.smallGroup");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className={cn("cursor-default text-tertiary", className)} aria-label={t("fewerThanFive")}>
          {DASH}
        </span>
      </TooltipTrigger>
      <TooltipContent title={t("fewerThanFive")}>{t("why")}</TooltipContent>
    </Tooltip>
  );
};

/**
 * The same, where there is no hover — a Home widget: the dash as the figure and the reason as the line under it.
 */
export const SuppressedHint: React.FC<{ answered?: boolean; className?: string }> = ({ answered = false, className }) => {
  const t = useTranslations("common.smallGroup");
  return (
    <span className={cn("block truncate text-hint text-tertiary", className)}>
      {answered ? t("fewerThanFiveAnswered") : t("fewerThanFive")}
    </span>
  );
};

/** The figure a hidden one reads as on Home, where `SuppressedHint` carries the reason. */
export const SUPPRESSED_FIGURE = DASH;
