"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { previousScreen, subscribeToTrail, type TrailEntry } from "@/lib/navigation/backTrail";

type BackLinkProps = {
  /** Where a page opened directly goes back to — its parent — and that parent's name ("Company hub"). */
  parent: { href: string; label: string };
  className?: string;
};

/**
 * The one back link (‹ …) of the product (QA43, RULES-2026-11-30 § 1): it returns to the screen the person was just
 * on — the same tab, filter and scroll — and is labelled with that screen's name ("‹ Manage hub"). Only a page opened
 * directly (a new tab, a link from an email or a notification) goes back to its `parent`. The trail is
 * `lib/navigation/backTrail`, kept by `NavigationTrail` in the app shell. 13/20 500 accent, the arrow 16, 4 apart.
 */
export default function BackLink({ parent, className }: BackLinkProps) {
  const t = useTranslations("common");
  // Read after mount: the server has no trail, and the first client render must match it.
  const [previous, setPrevious] = useState<TrailEntry | null>(null);
  useEffect(() => {
    const update = () => setPrevious(previousScreen());
    update();
    return subscribeToTrail(update);
  }, []);

  const href = previous?.url ?? parent.href;
  const label = previous ? previous.label || t("actions.back") : parent.label;

  return (
    <Link
      href={href}
      scroll={previous ? false : undefined}
      className={cn(
        "inline-flex w-fit items-center gap-1 text-label leading-5 font-medium text-accent-text no-underline hover:underline",
        className,
      )}
    >
      <Icon icon={ArrowLeft01Icon} size="sm" />
      {label}
    </Link>
  );
}
