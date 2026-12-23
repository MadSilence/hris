"use client";

import * as React from "react";

/** The screen the windows are drawn for, the smallest they are made, and the room left above and below. */
const DRAWN_FOR = 1710;
const SMALLEST = 0.8;
const ROOM = 48;
/** Under this width a window is a phone's, full size and scrolling. */
const PHONE = 640;

export const dialogScale = (height: number, screenWidth: number, screenHeight: number): number =>
  screenWidth < PHONE || height <= screenHeight - ROOM ? 1 : Math.min(1, Math.max(SMALLEST, screenWidth / DRAWN_FOR));

/**
 * How much smaller a window is made so that one drawn for a bigger screen still fits: 1 whenever it fits as it is.
 * An element's own `zoom` does not change its `scrollHeight`, so the measure does not chase itself.
 */
export const useDialogScale = () => {
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const [scale, setScale] = React.useState(1);

  React.useLayoutEffect(() => {
    if (!node) return;
    const measure = () =>
      setScale(dialogScale(Math.max(node.offsetHeight, node.scrollHeight), window.innerWidth, window.innerHeight));
    measure();
    window.addEventListener("resize", measure);
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    // The window's own box stops at the screen; what is inside keeps growing.
    watch?.observe(node);
    for (const child of node.children) watch?.observe(child);
    return () => {
      window.removeEventListener("resize", measure);
      watch?.disconnect();
    };
  }, [node]);

  return { ref: setNode, scale };
};
