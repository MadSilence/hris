"use client";

import * as React from "react";

import { cn } from "@/lib/cn";
import { useFieldDescription } from "./field-error";

/* Field chrome shared by every text-like control. An invalid field gets the red border; the message is the caller's. */
export const fieldClasses = cn(
  "w-full min-w-0 rounded-control border border-strong bg-card text-body text-primary",
  "transition-[border-color,box-shadow] duration-(--duration-hover) outline-none",
  "placeholder:text-tertiary hover:bg-subtle",
  "focus-visible:border-accent focus-visible:bg-card focus-visible:shadow-focus focus-visible:outline-none",
  "aria-invalid:border-danger aria-invalid:hover:border-danger",
  "disabled:cursor-not-allowed disabled:bg-subtle disabled:border-field disabled:text-disabled",
  // `:read-only` matches every element that is not a text control: unscoped, it paints a select grey.
  "[&:is(input,textarea):read-only]:bg-subtle",
);

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, "aria-describedby": describedBy, ...props }, ref) => {
  const description = useFieldDescription(describedBy);
  return (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      aria-describedby={description}
      className={cn(
        fieldClasses,
        "h-9 px-3",
        "file:mr-3 file:inline-flex file:h-full file:border-0 file:bg-transparent file:text-body file:font-medium file:text-primary",
        className,
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
