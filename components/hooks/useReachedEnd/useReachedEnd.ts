"use client";

import * as React from "react";

/**
 * More of a long list as its end comes into view: the ref goes on the element at the end. Watched afresh after each
 * page, so an end still in view asks for the next one. Where the browser has no observer it asks for nothing.
 */
export const useReachedEnd = ({
  hasMore,
  busy,
  onReach,
  margin,
  root,
}: {
  hasMore: boolean;
  busy: boolean;
  onReach: () => unknown;
  /** How far before the end to ask, as an observer's `rootMargin`. */
  margin?: string;
  /** The selector of the box the list scrolls in, above the end: against the window a margin ahead of it does not count. */
  root?: string;
}): React.RefCallback<HTMLElement> => {
  const [end, setEnd] = React.useState<HTMLElement | null>(null);
  const latest = React.useRef(onReach);
  latest.current = onReach;
  React.useEffect(() => {
    if (!end || !hasMore || busy || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void latest.current();
      },
      { ...(margin ? { rootMargin: margin } : {}), ...(root ? { root: end.closest(root) } : {}) },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [end, hasMore, busy, margin, root]);
  return setEnd;
};
