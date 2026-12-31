"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Banner } from "@/components/desact/alert";
import { cn } from "@/lib/cn";

/** Above the card after a save met somebody else's: what was typed stays, and the next Save keeps it. */
export const SavedElsewhere: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("settings");
  return (
    <Banner className={cn("mx-auto mb-7 w-full max-w-[920px] [&_svg]:mt-px [&_svg]:size-[18px]", className)}>
      <span className="text-primary">{t("savedElsewhere")}</span>
    </Banner>
  );
};
