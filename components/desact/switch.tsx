"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";

import { cn } from "@/lib/cn";

/* A toggle. Whole-pixel geometry on purpose, so the thumb never lands a hair off. The hit area reaches 24 px. */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer relative inline-flex h-5.5 w-9 shrink-0 items-center rounded-pill p-0.5",
        "transition-colors duration-(--duration-hover)",
        "before:absolute before:-inset-y-px before:inset-x-0 before:content-['']",
        "data-[state=checked]:bg-accent data-[state=unchecked]:bg-strong",
        // One step darker on hover, as a button deepens: the pill otherwise gives no sign it can be pressed.
        "enabled:hover:data-[state=checked]:bg-accent-hover enabled:hover:data-[state=unchecked]:bg-disabled",
        "disabled:cursor-not-allowed disabled:data-[state=checked]:bg-accent-ring disabled:data-[state=unchecked]:bg-field",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-4.5 rounded-pill bg-card shadow-card transition-transform duration-(--duration-hover) data-[state=checked]:translate-x-3.5 data-[state=unchecked]:translate-x-0"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
