"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import BackLink from "@/components/layout/BackLink";
import { cn } from "@/lib/cn";
import { settingsGroups } from "@/components/modules/settings/config/settings.config";

type SettingsPageHeaderProps = {
  title: string;
  /** The parent the back link names and opens. Without it, Settings. */
  backHref?: string;
  /** The parent's name ("Roles"); without it the name follows `backHref` — Settings, Reviews, a settings item. */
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
const REVIEW_TABS: Record<string, "me" | "forms"> = {
  "/reviews/me": "me",
  "/reviews/forms": "forms",
};
/** Pages under one settings item that is not their own address (Offices is a tab of Legal entities & offices). */
const SETTINGS_ALIASES: Record<string, string> = {
  "/settings/general/offices": "/settings/general/legal-entities",
};

/** The settings item a page belongs to: the item at that address, else the one whose address it extends. */
const settingsItemOf = (href: string) => {
  const path = SETTINGS_ALIASES[href] ?? href;
  const items = settingsGroups.flatMap((group) => group.items);
  return items.find((item) => item.href === path) ?? items.find((item) => path.startsWith(`${item.href}/`)) ?? null;
};

/** A settings (or other sub-) page's header: the back link over the title. */
export default function SettingsPageHeader({
  title,
  backHref,
  backLabel,
  leading,
  className,
}: SettingsPageHeaderProps) {
  const tNav = useTranslations("navigation");
  const tCommon = useTranslations("common");
  const tReviews = useTranslations("reviews");
  const href = backHref ?? "/settings";
  const known = KNOWN_PARENTS[href];
  const reviewTab = REVIEW_TABS[href];
  const item = known || reviewTab ? null : settingsItemOf(href);
  // The link names its parent; "Back" is only for a parent nobody has named.
  const label =
    backLabel ??
    (known
      ? tNav(`menu.${known}`)
      : reviewTab
        ? tReviews(`layout.tabs.${reviewTab}.label`)
        : item
          ? tNav(item.labelKey)
          : tCommon("actions.back"));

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
