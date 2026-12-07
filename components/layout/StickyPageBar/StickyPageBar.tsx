"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * A page's heading row that stays in view while the content scrolls — for an editor whose Save sits in the heading.
 * Its white reaches the window's edges, and a hairline appears once it has stuck. Both are a `border-image` drawn
 * outward: it paints past the bar without making the page wider (a wide pseudo-element caused a horizontal scrollbar).
 */
export function StickyPageBar({ children, className }: { children: React.ReactNode; className?: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  // The bar sits one pixel above the scroller's top edge, so it is wholly visible only while it rests in
  // the page; once it sticks, that pixel is cut off and it is no longer fully inside.
  useEffect(() => {
    const node = bar.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setStuck(entry.intersectionRatio < 1),
      { root: node.closest("main"), threshold: [1] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={bar}
      data-stuck={stuck ? "true" : undefined}
      className={cn(
        "sticky -top-px z-20 -mt-4 py-4",
        stuck
          ? "[border-image:linear-gradient(to_top,var(--border-divider)_1px,var(--surface-page)_1px)_fill_0//0_100vmax]"
          : "[border-image:linear-gradient(var(--surface-page),var(--surface-page))_fill_0//0_100vmax]",
        className,
      )}
    >
      {children}
    </div>
  );
}
