"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { cn } from "@/lib/cn";

/** A grid on its way: its search, its heads and its boxes. */
export const GridSkeleton: React.FC<{ columns: number; className?: string }> = ({ columns, className }) => {
  const t = useTranslations("common");
  const boxes = Array.from({ length: columns });
  return (
    <SettingsSheet role="status" aria-label={t("states.loadingShort")} className={cn("overflow-hidden", className)}>
      <div className="flex h-16 items-center px-[34px]"><span className="shimmer h-[18px] w-40 rounded-control bg-mist" /></div>
      <div className="flex h-20 items-center justify-end gap-[18px] border-t border-divider px-[34px]">
        {boxes.map((_, at) => <span key={at} className="flex w-24 justify-center"><span className="shimmer h-4 w-16 rounded-control bg-mist" /></span>)}
      </div>
      {Array.from({ length: 8 }, (_, row) => (
        <div key={row} className="flex h-14 items-center gap-[18px] border-t border-divider px-[34px]">
          <span className="min-w-0 flex-1"><span className="shimmer block h-4 w-32 rounded-control bg-mist" /></span>
          {boxes.map((_, at) => <span key={at} className="shimmer h-9.5 w-24 rounded-popover bg-mist" />)}
        </div>
      ))}
    </SettingsSheet>
  );
};
