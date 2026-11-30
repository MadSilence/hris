"use client";

import { useCallback, useEffect, useRef } from "react";

/** How close to an edge counts as being at it — a sub-pixel scroll position never leaves a fade behind. */
const EDGE = 1;

/** Sets `data-fade-top` / `data-fade-bottom` on a scrolling element from where it is scrolled to. */
export const updateScrollFade = (el: HTMLElement) => {
  const above = el.scrollTop > EDGE;
  const below = el.scrollHeight - el.clientHeight - el.scrollTop > EDGE;
  el.toggleAttribute("data-fade-top", above);
  el.toggleAttribute("data-fade-bottom", below);
};

/**
 * The scroll fade of RULES-2026-11-30 § 5 for any element that scrolls vertically: give it the `scroll-fade` class
 * and this ref. The fade is shown only on the side where there is more to scroll — measured on scroll, when the
 * element or its content changes size, and when its children change. It writes attributes rather than state, so a
 * scroll never re-renders the list.
 */
export function useScrollFade<T extends HTMLElement = HTMLDivElement>() {
  const cleanup = useRef<(() => void) | null>(null);

  const ref = useCallback((el: T | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!el) return;

    const update = () => updateScrollFade(el);
    update();
    el.addEventListener("scroll", update, { passive: true });

    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    resize?.observe(el);
    if (el.firstElementChild) resize?.observe(el.firstElementChild);

    const mutation = typeof MutationObserver === "undefined" ? null : new MutationObserver(update);
    mutation?.observe(el, { childList: true, subtree: true });

    cleanup.current = () => {
      el.removeEventListener("scroll", update);
      resize?.disconnect();
      mutation?.disconnect();
    };
  }, []);

  useEffect(() => () => cleanup.current?.(), []);

  return ref;
}
