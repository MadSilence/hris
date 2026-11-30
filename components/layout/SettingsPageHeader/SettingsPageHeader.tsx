"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import BackLink from "@/components/layout/BackLink";
import { cn } from "@/lib/cn";

type SettingsPageHeaderProps = {
  title: string;
  /** The parent a page opened directly goes back to. Without it, Settings. */
  backHref?: string;
  /** The parent's name ("Roles"); without it the name follows `backHref` — Settings, Reviews — or reads "Back". */
  backLabel?: string;
  /** Sits before the title — a flag, an avatar, an icon for the thing named. */
  leading?: ReactNode;
  className?: string;
};

/** Parents whose name the header knows without being told. */
const KNOWN_PARENTS: Record<string, "settings" | "reviews"> = {
  "/settings": "settings",
  "/reviews": "reviews",
};

/**
 * A settings (or other sub-) page's header: the one back link (‹ the screen one came from, or the parent — QA43,
 * RULES-2026-11-30 § 1) over the title, 24/32 — a sub-page keeps `text-page-title`; only sidebar pages take the 32/40
 * `PageTitle`.
 */
export default function SettingsPageHeader({
  title,
  backHref,
  backLabel,
  leading,
  className,
}: SettingsPageHeaderProps) {
  const tNav = useTranslations("navigation");
  const tCommon = useTranslations("common");
  const href = backHref ?? "/settings";
  const known = KNOWN_PARENTS[href];
  const label = backLabel ?? (known ? tNav(`menu.${known}`) : tCommon("actions.back"));

  return (
    <header className={cn("flex flex-col gap-3", className)}>
      <BackLink parent={{ href, label }} />
      <div className="flex min-w-0 items-center gap-4">
        {leading}
        <h1 className="text-page-title">{title}</h1>
      </div>
    </header>
  );
}
