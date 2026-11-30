"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { useScrollFade } from "./useScrollFade";

type ScrollFadeProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * A vertically scrolling box whose cut edge fades (RULES-2026-11-30 § 5): 24 px at the top when there is more above,
 * 24 px at the bottom when there is more below, nothing at either end. The caller sets the height (`max-h-…`,
 * `flex-1 min-h-0`); everything else is a plain `div`. For an element that is not a `div`, use `useScrollFade` with
 * the `scroll-fade` class.
 */
const ScrollFade = React.forwardRef<HTMLDivElement, ScrollFadeProps>(({ className, ...props }, forwarded) => {
  const fadeRef = useScrollFade<HTMLDivElement>();
  const ref = React.useCallback(
    (el: HTMLDivElement | null) => {
      fadeRef(el);
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [fadeRef, forwarded],
  );
  return <div ref={ref} className={cn("scroll-fade scroll-thumb overflow-y-auto", className)} {...props} />;
});
ScrollFade.displayName = "ScrollFade";

export default ScrollFade;
