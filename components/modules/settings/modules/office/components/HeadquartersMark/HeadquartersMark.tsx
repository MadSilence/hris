"use client";

import { useTranslations } from "next-intl";
import { Home01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";

/** The house beside the headquarters' name; the word is in its tooltip. */
export const HeadquartersMark: React.FC<{ size: "sm" | "lg" }> = ({ size }) => {
  const t = useTranslations("structure.offices");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span role="img" aria-label={t("headquarters")} className="relative inline-flex shrink-0 text-accent-text">
          <Icon icon={Home01Icon} size={size} />
        </span>
      </TooltipTrigger>
      <TooltipContent>{t("headquarters")}</TooltipContent>
    </Tooltip>
  );
};
