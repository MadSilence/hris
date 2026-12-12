"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

const KEYS = {
  hours: [
    { key: "logged", look: "att-logged" },
    { key: "overtime", look: "att-over" },
    { key: "noHours", look: "att-missing" },
    { key: "timeOff", look: "border border-field bg-card" },
    { key: "holiday", look: "bg-subtle" },
    { key: "today", look: "att-today" },
  ],
  // The Missing hours tab greys what was logged and fills what is owed, so the owed square leads.
  missing: [
    { key: "noHours", look: "att-missing-filled" },
    { key: "logged", look: "bg-mist" },
    { key: "timeOff", look: "border border-field bg-card" },
    { key: "today", look: "att-today" },
  ],
} as const;

/** What the squares mean, in the order a reader meets them. */
export const AttendanceLegend: FC<{ variant?: "hours" | "missing" }> = ({ variant = "hours" }) => {
  const t = useTranslations("attendance");
  return (
    <ul className="flex flex-wrap items-center gap-4 text-label font-normal text-secondary">
      {KEYS[variant].map(({ key, look }) => (
        <li key={key} className="flex items-center gap-1.5">
          <span className={cn("block h-4 w-3 rounded-glyph", look)} aria-hidden />
          {t(`legend.${key}`)}
        </li>
      ))}
    </ul>
  );
};
