"use client";

import * as React from "react";

import { cn } from "@/lib/cn";
import { useFieldDescription } from "./field-error";
import { fieldClasses } from "./input";

function Textarea({ className, "aria-describedby": describedBy, ...props }: React.ComponentProps<"textarea">) {
  const description = useFieldDescription(describedBy);
  return (
    <textarea
      data-slot="textarea"
      aria-describedby={description}
      className={cn(fieldClasses, "field-sizing-content min-h-20 resize-none px-3 py-2", className)}
      {...props}
    />
  );
}

export { Textarea };
