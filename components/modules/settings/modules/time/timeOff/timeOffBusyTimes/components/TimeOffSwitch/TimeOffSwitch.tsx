"use client";

import type { FC } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

const HREF = "/settings/time/leave-type";

/** Settings › Time off: its policies, or the times when fewer people can be away. */
export const TimeOffSwitch: FC<{ current: "policies" | "busy" }> = ({ current }) => {
  const t = useTranslations("timeOff.busyTimes");
  return (
    <nav aria-label={t("title")} className="flex w-fit gap-0.5 rounded-pill bg-mist p-1">
      {(["policies", "busy"] as const).map((tab) => (
        <Link
          key={tab}
          href={tab === "busy" ? `${HREF}?tab=busy` : HREF}
          replace
          scroll={false}
          aria-current={tab === current ? "page" : undefined}
          className={cn(
            "flex h-[30px] items-center rounded-pill px-[18px] text-label no-underline outline-none focus-visible:shadow-focus",
            tab === current ? "bg-card text-primary shadow-raised" : "text-secondary hover:text-primary",
          )}
        >
          {t(`tabs.${tab}`)}
        </Link>
      ))}
    </nav>
  );
};
