"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { noteLeaving, recordNavigation } from "@/lib/navigation/backTrail";

/**
 * Keeps the trail `BackLink` reads (QA43): it notes the screen's name and scroll as a person clicks or presses Enter
 * to leave it, and records every change of the address. Mounted once, in the app shell.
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
    // The page draws its list after it mounts; give it two frames before scrolling back to where the person was.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const main = document.querySelector("main");
        if (main) main.scrollTop = restoreScroll;
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [url]);

  return null;
}
