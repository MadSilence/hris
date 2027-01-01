"use client";

import * as React from "react";

/** How wide the place for the page is; 0 until it is measured. */
export const useRoom = (area: React.RefObject<HTMLElement | null>): number => {
  const [room, setRoom] = React.useState(0);
  React.useEffect(() => {
    const el = area.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setRoom(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [area]);
  return room;
};
