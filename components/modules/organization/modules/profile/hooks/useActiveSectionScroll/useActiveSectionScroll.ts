"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Options = {
  sectionIds: string[];
  /** How far below the scroller's top edge a section lands when picked, and counts as reached. */
  offsetTop?: number;
};

type Scroller = HTMLElement | Window;

/**
 * What scrolls the page around the sections: the nearest ancestor that scrolls vertically, or the window.
 * Found from the sections themselves, so the hook never needs to be told which element the app shell scrolls.
 */
export function scrollerOf(node: HTMLElement): Scroller {
  for (let el = node.parentElement; el; el = el.parentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(el).overflowY)) return el;
  }
  return window;
}

function measure(scroller: Scroller) {
  if (scroller instanceof Window) {
    return {
      top: 0,
      scrollTop: window.scrollY,
      height: window.innerHeight,
      scrollHeight: document.documentElement.scrollHeight,
    };
  }
  return {
    top: scroller.getBoundingClientRect().top,
    scrollTop: scroller.scrollTop,
    height: scroller.clientHeight,
    scrollHeight: scroller.scrollHeight,
  };
}

export function useActiveSectionScroll({ sectionIds, offsetTop = 0 }: Options) {
  const [activeId, setActiveId] = useState<string | null>(sectionIds[0] ?? null);
  // State rather than a ref: the sections may mount after the ids are known, and the listener has to follow them.
  const [scroller, setScroller] = useState<Scroller | null>(null);
  const sectionsRef = useRef<Record<string, HTMLElement | null>>({});
  const rafRef = useRef<number | null>(null);
  /** A section picked in the list stays lit while it is in view, until the reader scrolls by hand. */
  const pickedRef = useRef<string | null>(null);

  const registerSection = useCallback((id: string, el: HTMLElement | null) => {
    sectionsRef.current[id] = el;
    if (el) setScroller((current) => current ?? scrollerOf(el));
  }, []);

  const scrollToId = useCallback(
    (id: string) => {
      const node = sectionsRef.current[id];
      if (!scroller || !node) return;

      const view = measure(scroller);
      pickedRef.current = id;
      scroller.scrollTo({ top: view.scrollTop + node.getBoundingClientRect().top - view.top - offsetTop, behavior: "smooth" });
      setActiveId(id);
    },
    [scroller, offsetTop],
  );

  const key = sectionIds.join("|");

  useEffect(() => {
    if (!scroller) return;

    const onScroll = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const view = measure(scroller);
        // A section's top and bottom as seen from the scroller's top edge.
        const place = (el: HTMLElement) => {
          const rect = el.getBoundingClientRect();
          return { top: rect.top - view.top, bottom: rect.bottom - view.top };
        };

        const picked = pickedRef.current ? sectionsRef.current[pickedRef.current] : null;
        if (picked) {
          const at = place(picked);
          if (at.top < view.height && at.bottom > 0) {
            setActiveId(pickedRef.current);
            return;
          }
        }
        // The section in view: the last one whose top has reached the top of the area. A short last section
        // never reaches it — at the bottom of the scroll the last section is the one in view.
        const present = sectionIds.filter((id) => sectionsRef.current[id]);
        const atBottom = view.scrollTop + view.height >= view.scrollHeight - 2;
        let bestId: string | null = present[0] ?? null;
        if (atBottom && view.scrollTop > 0) {
          bestId = present[present.length - 1] ?? bestId;
        } else {
          for (const id of present) {
            if (place(sectionsRef.current[id]!).top - offsetTop <= 16) bestId = id;
          }
        }
        if (bestId) setActiveId(bestId);
      });
    };

    // Scrolling by hand lets go of a section picked in the list.
    const release = () => {
      pickedRef.current = null;
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("wheel", release, { passive: true });
    scroller.addEventListener("touchstart", release, { passive: true });
    scroller.addEventListener("keydown", release);
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("wheel", release);
      scroller.removeEventListener("touchstart", release);
      scroller.removeEventListener("keydown", release);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scroller, key, offsetTop]);

  return useMemo(
    () => ({ activeId, registerSection, scrollToId }),
    [activeId, registerSection, scrollToId],
  );
}
