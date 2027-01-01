import * as React from "react";

/**
 * More of a long list as its end comes into view: the ref goes on the element at the end. Watched afresh after each
 * page, so an end still in view asks for the next one.
 */
export const useReachedEnd = ({
  hasMore,
  busy,
  onReach,
  margin,
}: {
  hasMore: boolean;
  busy: boolean;
  onReach: () => unknown;
  /** How far before the end to ask, as an observer's `rootMargin`. */
  margin?: string;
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
      margin ? { rootMargin: margin } : undefined,
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [end, hasMore, busy, margin]);
  return setEnd;
};
