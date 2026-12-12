"use client";

import { RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";

type Options = {
  containerRef: RefObject<HTMLElement | null>;
  sectionIds: string[];
  offsetTop?: number;
};

export function useActiveSectionScroll({ containerRef, sectionIds, offsetTop = 8 }: Options) {
  const [activeId, setActiveId] = useState<string | null>(sectionIds[0] ?? null);
  const sectionsRef = useRef<Record<string, HTMLElement | null>>({});
  const rafRef = useRef<number | null>(null);
  /** A section picked in the list stays lit while it is in view, until the reader scrolls by hand. */
  const pickedRef = useRef<string | null>(null);

  const registerSection = useCallback((id: string, el: HTMLElement | null) => {
    sectionsRef.current[id] = el;
  }, []);

  const scrollToId = useCallback(
    (id: string) => {
      const container = containerRef.current;
      const node = sectionsRef.current[id];
      if (!container || !node) return;

      pickedRef.current = id;
      container.scrollTo({ top: node.offsetTop - offsetTop, behavior: "smooth" });
      setActiveId(id);
    },
    [containerRef, offsetTop],
  );

  const key = sectionIds.join("|");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onScroll = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const current = container.scrollTop;
        const picked = pickedRef.current ? sectionsRef.current[pickedRef.current] : null;
        if (picked && picked.offsetTop < current + container.clientHeight && picked.offsetTop + picked.offsetHeight > current) {
          setActiveId(pickedRef.current);
          return;
        }
        // The section in view: the last one whose top has reached the top of the area. A short last section
        // never reaches it — at the bottom of the scroll the last section is the one in view.
        const present = sectionIds.filter((id) => sectionsRef.current[id]);
        const atBottom = current + container.clientHeight >= container.scrollHeight - 2;
        let bestId: string | null = present[0] ?? null;
        if (atBottom && current > 0) {
          bestId = present[present.length - 1] ?? bestId;
        } else {
          for (const id of present) {
            const el = sectionsRef.current[id]!;
            if (el.offsetTop - offsetTop <= current + 16) bestId = id;
          }
        }
        if (bestId) setActiveId(bestId);
      });
    };

    // Scrolling by hand lets go of a section picked in the list.
    const release = () => {
      pickedRef.current = null;
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    container.addEventListener("wheel", release, { passive: true });
    container.addEventListener("touchstart", release, { passive: true });
    container.addEventListener("keydown", release);
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      container.removeEventListener("scroll", onScroll);
      container.removeEventListener("wheel", release);
      container.removeEventListener("touchstart", release);
      container.removeEventListener("keydown", release);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, key, offsetTop]);

  return useMemo(
    () => ({ activeId, registerSection, scrollToId }),
    [activeId, registerSection, scrollToId],
  );
}
