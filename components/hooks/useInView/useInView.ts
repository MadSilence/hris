"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True once the element comes near the screen, and from then on: what is costly to read is read as the reader gets to
 * it, not all at the opening of the page. Without an observer (an old browser) everything is in view.
 */
export const useInView = <T extends HTMLElement>({
  margin = "240px",
  root,
}: {
  margin?: string;
  /** The selector of the box it scrolls in, above it: against the window a margin ahead of it does not count. */
  root?: string;
} = {}) => {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen) return;
    const el = ref.current;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setSeen(true);
      },
      { rootMargin: margin, ...(root ? { root: el.closest(root) } : {}) },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [seen, margin, root]);
  return { ref, seen };
};
