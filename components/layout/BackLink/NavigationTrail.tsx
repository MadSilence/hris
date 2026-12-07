"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { noteLeaving, recordNavigation, restorePageScroll } from "@/lib/navigation/backTrail";

/**
 * Keeps the trail `BackLink` reads: the screen's name and scroll as a person leaves it, and every change of address.
 * Mounted once, in the app shell.
 */
export default function NavigationTrail() {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";
  const url = search ? `${pathname}?${search}` : pathname;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") noteLeaving();
    };
    document.addEventListener("click", noteLeaving, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("click", noteLeaving, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, []);

  useEffect(() => {
    const { restoreScroll } = recordNavigation(url);
    if (!restoreScroll) return;
    // The list often renders after a request: keep scrolling back on each frame until it is long enough, for at most
    // 1.5 s. A person who scrolls or presses a key meanwhile has taken over.
    const deadline = performance.now() + 1500;
    let frame = 0;
    let stopped = false;
    const stop = () => {
      stopped = true;
    };
    const attempt = () => {
      if (stopped || restorePageScroll(restoreScroll) || performance.now() > deadline) return;
      frame = requestAnimationFrame(attempt);
    };
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    window.addEventListener("keydown", stop, { once: true });
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(attempt);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [url]);

  return null;
}
