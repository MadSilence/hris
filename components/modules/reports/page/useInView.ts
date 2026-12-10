"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True once the element comes near the screen, and from then on: cards are counted one by one as they come into
 * view, not all at the opening of the page. Without an observer (a test, an old browser) everything is in view.
 */
export const useInView = <T extends HTMLElement>(margin = "240px") => {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (seen) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [seen, margin]);
  return { ref, seen };
};
