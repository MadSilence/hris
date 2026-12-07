"use client";

import * as React from "react";

import { cn } from "@/lib/cn";
import { NOT_FOUND_MOVING, NOT_FOUND_STILL } from "./notFoundScenes";

/*
 * The 404 page's drawing — the one picture in the product that moves. The balls fall once and stay.
 *
 * The timeline is restarted on mount: SMIL counts from when the document's timeline began, so reached by an in-app
 * link the animation would long be over. Under `prefers-reduced-motion: reduce` the still cut is drawn.
 */
export function NotFoundDrawing({ className }: { className?: string }) {
  const svg = React.useRef<SVGSVGElement>(null);
  const [still, setStill] = React.useState(false);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }
    svg.current?.setCurrentTime?.(0);
  }, []);

  return (
    <svg
      ref={svg}
      viewBox="0 0 240 150"
      width={480}
      height={300}
      fill="none"
      aria-hidden
      className={cn("h-auto max-w-full shrink-0 text-(--illustration-ring)", className)}
    >
      {still ? NOT_FOUND_STILL : NOT_FOUND_MOVING}
    </svg>
  );
}
