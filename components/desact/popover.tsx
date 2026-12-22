"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "@/lib/cn";
import { useBesideDialogs } from "./beside-dialogs";

function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

/** How close a popover or a menu may come to any edge of the window. */
export const WINDOW_EDGE = 16;

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  collisionPadding = WINDOW_EDGE,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const beside = useBesideDialogs();
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        {...beside.mark}
        data-slot="popover-content"
        data-motion="menu"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-popover border border-divider bg-overlay p-4 text-primary shadow-popover outline-hidden",
          beside.className,
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

function PopoverAnchor({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
