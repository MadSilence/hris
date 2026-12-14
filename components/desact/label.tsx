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
        // Beside a checkbox, a switch or a radio the label is the control's text, not a field's heading: the gap a
        // heading keeps above its field would push the text off the control's middle. Inside a form Radix puts a
        // hidden input between the control and the label.
        "[[data-slot=checkbox]+&]:mb-0 [[data-slot=switch]+&]:mb-0 [[data-slot=radio-group-item]+&]:mb-0",
        "[[data-slot=checkbox]+input+&]:mb-0 [[data-slot=switch]+input+&]:mb-0 [[data-slot=radio-group-item]+input+&]:mb-0",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-disabled peer-disabled:cursor-not-allowed peer-disabled:text-disabled",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
