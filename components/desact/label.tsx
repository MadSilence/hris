"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";

import { cn } from "@/lib/cn";

/*
 * A field's label sits above it, always; the placeholder never replaces it. An optional field says "Optional" after
 * the label (`OptionalMark`), and nothing marks a required one.
 */
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "mb-2 block text-label text-primary select-none",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-disabled peer-disabled:cursor-not-allowed peer-disabled:text-disabled",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
