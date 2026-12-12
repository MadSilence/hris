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

/** Whether the reader is in a section is read from where its heading sits: in the top quarter or above it. */
export const currentAnchor = (
  tops: { id: string; top: number }[],
  viewHeight: number,
  atBottom: boolean,
): string | null => {
  if (tops.length === 0) return null;
  // At the end of the page the last sections cannot reach the top; the last heading on screen is the one being read.
  const limit = atBottom ? viewHeight : viewHeight * 0.25;
  let current: string | null = null;
  for (const { id, top } of tops) if (top <= limit) current = id;
  return current ?? tops[0].id;
};

/**
 * Which of the anchored sections the reader is in, from the position of each section's heading. Worked out on every
 * scroll of any box: the page scrolls inside the shell, not the window.
 */
export const useSectionInView = (anchors: string[]): string | null => {
  const [current, setCurrent] = useState<string | null>(null);
  const key = anchors.join("|");
  useEffect(() => {
    if (anchors.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const tops = anchors.flatMap((id) => {
        const el = document.getElementById(id);
        return el ? [{ id, top: el.getBoundingClientRect().top }] : [];
      });
      const scroller = findScroller(document.getElementById(anchors[0]));
      const atBottom = scroller ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2 : false;
      setCurrent(currentAnchor(tops, window.innerHeight, atBottom));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
    // The anchors are compared by their joined key: a new array with the same ids is the same set.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return current ?? anchors[0] ?? null;
};

const findScroller = (from: Element | null): Element | null => {
  let el: Element | null = from;
  while (el) {
    const style = getComputedStyle(el);
    if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight) return el;
    el = el.parentElement;
  }
  return document.scrollingElement;
};
