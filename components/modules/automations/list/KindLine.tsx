"use client";

import * as React from "react";
import { AiMagicIcon, FlashIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/** "✦ Agent" in the accent or "⚡ Flow" in grey, under a card's name. */
export const KindLine: React.FC<{ agent: boolean; className?: string }> = ({ agent, className }) => {
  const t = useTranslations("automationsList");
  return (
    <span className={cn("flex items-center gap-1 text-hint font-medium", agent ? "text-accent-text" : "text-secondary", className)}>
      <Icon icon={agent ? AiMagicIcon : FlashIcon} size="sm" className="size-3" />
      {agent ? t("card.kindAgent") : t("card.kindFlow")}
    </span>
  );
};
