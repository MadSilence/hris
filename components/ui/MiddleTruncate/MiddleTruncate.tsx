"use client";

import * as React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { middleCutParts } from "@/lib/middleCut";

/**
 * A file or document name on one line, cut **in the middle** when it does not fit — "Employment contract – Ann…final
 * v3.pdf" — so versions and endings stay visible; the whole name in a tooltip, only when cut. Chat names and other
 * titles fade at the end instead.
 */
export function MiddleTruncate({ text, className }: { text: string; className?: string }) {
  const head = React.useRef<HTMLSpanElement>(null);
  const [open, setOpen] = React.useState(false);
  const parts = middleCutParts(text);
  const isCut = () => {
    const el = head.current;
    return Boolean(el && el.scrollWidth > el.clientWidth + 0.5);
  };
  return (
    <Tooltip open={open} onOpenChange={(next) => setOpen(next && isCut())}>
      <TooltipTrigger asChild>
        <span className={cn("inline-flex min-w-0 max-w-full", className)} aria-label={text}>
          <span ref={head} aria-hidden className="min-w-0 overflow-hidden text-ellipsis whitespace-pre">
            {parts.head}
          </span>
          {parts.tail && (
            <span aria-hidden className="shrink-0 whitespace-pre">
              {parts.tail}
            </span>
          )}
        </span>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
}
