"use client";

import * as React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";

type TruncatedTextProps = {
  /** The whole text: what the tooltip says, and what is drawn when `children` is absent. */
  text: string;
  children?: React.ReactNode;
  className?: string;
};

/**
 * One line that ends in … when it does not fit, and **only then** shows its whole text in a tooltip. Whether it is cut
 * is measured when the pointer or the focus arrives.
 */
export function TruncatedText({ text, children, className }: TruncatedTextProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [open, setOpen] = React.useState(false);
  const isCut = () => {
    const el = ref.current;
    return Boolean(el && el.scrollWidth > el.clientWidth + 0.5);
  };
  return (
    <Tooltip open={open} onOpenChange={(next) => setOpen(next && isCut())}>
      <TooltipTrigger asChild>
        <span ref={ref} className={cn("min-w-0 truncate", className)}>
          {children ?? text}
        </span>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
}
