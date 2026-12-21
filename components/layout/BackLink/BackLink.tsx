"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { previousScreen, subscribeToTrail, type TrailEntry } from "@/lib/navigation/backTrail";

type BackLinkProps = {
  /** The screen this one belongs to and its name ("Company hub") — what the link always says, wherever one came from. */
  parent: { href: string; label: string };
  /**
   * The rare screen whose back link returns to whatever came before it, named by it — one profile opened from another.
   * When the previous screen passes, the link goes there under its name instead of the parent.
   */
  followTrail?: (previous: TrailEntry) => boolean;
  className?: string;
};

const pathOf = (url: string) => url.split("?")[0];

/**
 * The one back link of the product. It names the parent and opens it, never "the page before" — except where a screen
 * asks for the trail (`followTrail`). When the screen just left *is* the parent, it goes back to it as it was left
 * (tab, filter, scroll). The trail is `lib/navigation/backTrail`, kept by `NavigationTrail`.
 */
export default function BackLink({ parent, followTrail, className }: BackLinkProps) {
  // Read after mount: the server has no trail, and the first client render must match it.
  const [previous, setPrevious] = useState<TrailEntry | null>(null);
  useEffect(() => {
    const update = () => setPrevious(previousScreen());
    update();
    return subscribeToTrail(update);
  }, []);

  const trailed = previous && followTrail?.(previous) && previous.label ? previous : null;
  const backToParent = previous && pathOf(previous.url) === pathOf(parent.href) ? previous : null;
  const target = trailed ?? backToParent;
  const href = target?.url ?? parent.href;
  const label = trailed ? trailed.label : parent.label;

  return (
    <Link
      href={href}
      scroll={target ? false : undefined}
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
