"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

import { cn } from "@/lib/cn";
import { useBesideDialogs } from "./beside-dialogs";
import { WINDOW_EDGE } from "./popover";

/*
 * A tooltip: an explanation only. Light — the one exception to the dark overlay surfaces. `title` adds a first line.
 *
 * Shown after 400 ms and hidden at once; while one is open the next shows without delay, which needs every tooltip
 * under one provider (`AppProviders`). A tooltip outside it (a test, its own portal) brings its own provider.
 */
const TOOLTIP_DELAY_MS = 400;

const HasTooltipProvider = React.createContext(false);

function TooltipProvider({
  delayDuration = TOOLTIP_DELAY_MS,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props}>
      <HasTooltipProvider.Provider value={true}>{children}</HasTooltipProvider.Provider>
    </TooltipPrimitive.Provider>
  );
}

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  const shared = React.useContext(HasTooltipProvider);
  const root = <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
  return shared ? root : <TooltipProvider>{root}</TooltipProvider>;
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  sideOffset = 8,
  collisionPadding = WINDOW_EDGE,
  title,
  children,
  ...props
}: Omit<React.ComponentProps<typeof TooltipPrimitive.Content>, "title"> & {
  /** A first line in the primary text, 500 — what the rest is about. */
  title?: React.ReactNode;
}) {
  const beside = useBesideDialogs();
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        {...beside.mark}
        data-slot="tooltip-content"
        data-motion="menu"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "z-50 w-fit max-w-[240px] origin-(--radix-tooltip-content-transform-origin) break-words",
          "rounded-popover border border-divider bg-overlay px-3 py-2 text-hint text-secondary shadow-popover",
          beside.className,
          className,
        )}
        {...props}
      >
        {title ? <p className="font-medium text-primary">{title}</p> : null}
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
