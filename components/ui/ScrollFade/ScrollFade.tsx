"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { useScrollFade } from "./useScrollFade";

type ScrollFadeProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * A vertically scrolling box whose cut edge fades where there is more to scroll. The caller sets the height. For an
 * element that is not a `div`, use `useScrollFade` with the `scroll-fade` class.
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
